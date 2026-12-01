// Dashboard widget: one block per softener (live tiles bound to the published
// features, plus a computed regeneration status) and a refresh button.
import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { FEATURE, softenerIds } from './devices/softener.js';
import { t } from './text.js';

const logger = createLogger({ name: 'widgets' });

export const SOFTENER_STATUS_WIDGET = 'softener_status';
const REFRESH_ACTION = 'refresh';

function softenerComponents(gladys, snapshot) {
  const ids = softenerIds(gladys, snapshot.serial);
  return [
    {
      type: 'value',
      label: t('Salt level', 'Niveau de sel', 'Salzstand', 'Nivel de sal'),
      icon: 'droplet',
      device_feature: ids.feature(FEATURE.SALT_LEVEL),
    },
    {
      type: 'value',
      label: t('Salt autonomy', 'Autonomie en sel', 'Salzreichweite', 'Autonomía de sal'),
      icon: 'calendar',
      device_feature: ids.feature(FEATURE.SALT_DAYS),
    },
    {
      type: 'value',
      label: t('Water counter', "Compteur d'eau", 'Wasserzähler', 'Contador de agua'),
      icon: 'activity',
      device_feature: ids.feature(FEATURE.WATER_TOTAL),
    },
    {
      type: 'status',
      items: [
        {
          label: t('Regeneration', 'Régénération', 'Regeneration', 'Regeneración'),
          icon: 'refresh-cw',
          value: snapshot.regenerationActive
            ? t('Running', 'En cours', 'Läuft', 'En curso')
            : t('Idle', 'Au repos', 'Bereit', 'En reposo'),
          color: snapshot.regenerationActive ? WIDGET_COLORS.INFO : WIDGET_COLORS.SUCCESS,
        },
      ],
    },
  ];
}

export const WIDGETS = {
  [SOFTENER_STATUS_WIDGET]: {
    async get(gladys, { service }) {
      logger.debug(`onWidgetGet <- ${SOFTENER_STATUS_WIDGET}`);
      const snapshots = service.snapshots;
      const components = snapshots.length
        ? snapshots.flatMap((snapshot) => softenerComponents(gladys, snapshot))
        : [
            {
              type: 'text',
              text: t(
                'No softener read yet: check the account in the configuration.',
                'Aucun adoucisseur lu : vérifiez le compte dans la configuration.',
                'Noch keine Anlage gelesen: Konto in der Konfiguration prüfen.',
                'Ningún descalcificador leído: compruebe la cuenta en la configuración.',
              ),
            },
          ];
      components.push({
        type: 'button',
        label: t('Refresh', 'Rafraîchir', 'Aktualisieren', 'Actualizar'),
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: REFRESH_ACTION, params: {} },
      });
      return { ttl_seconds: 300, components };
    },

    async action(gladys, { actionKey, service, config }) {
      if (actionKey !== REFRESH_ACTION) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      const read = await service.refresh(config);
      return t(
        `${read.length} softener(s) refreshed.`,
        `${read.length} adoucisseur(s) rafraîchi(s).`,
        `${read.length} Anlage(n) aktualisiert.`,
        `${read.length} descalcificador(es) actualizado(s).`,
      );
    },
  },
};

/** Ask the core to re-pull the widgets now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
