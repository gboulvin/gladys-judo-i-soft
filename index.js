// -----------------------------------------------------------------------------
// Entry point: wires the SDK to the softener service (src/devices/). Handlers
// are registered BEFORE connect(). The SDK reads GLADYS_HOST_API_URL,
// GLADYS_INTEGRATION_TOKEN and GLADYS_INTEGRATION_SELECTOR by itself.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import { createSoftenerService } from './src/devices/index.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';
import { t } from './src/text.js';

const gladys = new GladysIntegration();
const service = createSoftenerService(gladys);

let config = normalizeConfig();
let timer = null;

// Never log the error of a login with its URL: the cloud client only throws
// messages without credentials.
async function refreshAndReport() {
  try {
    await service.refresh(config);
    await gladys.setConnectionStatus(true);
    refreshWidgets(gladys);
  } catch (err) {
    logger.warn(`Refresh failed: ${err.message}`);
    await gladys
      .setConnectionStatus(
        false,
        t(
          'JUDO cloud not reachable or account refused.',
          'Cloud JUDO injoignable ou compte refusé.',
          'JUDO-Cloud nicht erreichbar oder Konto abgelehnt.',
          'Nube JUDO inaccesible o cuenta rechazada.',
        ),
      )
      .catch(() => {});
  }
}

function restartTimer() {
  stopTimer();
  timer = setInterval(refreshAndReport, config.poll_frequency * 1000);
}

function stopTimer() {
  clearInterval(timer);
  timer = null;
}

// Discovery: the softeners of the account.
gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> reading the JUDO cloud');
  await gladys.publishDiscoveredDevices(await service.discover(config));
});

// Manifest action: the button of the Configuration screen.
gladys.onAction('test_connection', async () => {
  const read = await service.refresh(config);
  return t(
    `Connection OK: ${read.length} softener(s) found.`,
    `Connexion OK : ${read.length} adoucisseur(s) trouvé(s).`,
    `Verbindung OK: ${read.length} Anlage(n) gefunden.`,
    `Conexión correcta: ${read.length} descalcificador(es) encontrado(s).`,
  );
});

for (const [key, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(key, (fields) => handler(gladys, { fields, service, config }));
}

for (const [key, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(key, (request) => widget.get(gladys, { ...request, service, config }));
  gladys.onWidgetAction(key, (actionKey, params, { settings }) =>
    widget.action(gladys, { actionKey, params, settings, service, config }),
  );
}

gladys.onConfigUpdated(async (newConfig) => {
  config = normalizeConfig(newConfig);
  restartTimer();
  await refreshAndReport();
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    restartTimer();
    await refreshAndReport();
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
  }
});

gladys.on('disconnected', stopTimer);

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
  stopTimer();
});

logger.info('Starting the JUDO i-soft integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
