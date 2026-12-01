// -----------------------------------------------------------------------------
// Softener service: owns the cloud client and the last snapshots, discovers
// the devices, publishes their states.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { createJudoClient } from '../judo.js';
import { buildDevice, publishSnapshot, softenerIds } from './softener.js';

const logger = createLogger({ name: 'softeners' });

// Every scene trigger key the code fires (each must be in the manifest).
export { REGENERATION_STARTED_TRIGGER, SALT_LOW_TRIGGER } from './softener.js';

export function createSoftenerService(gladys, createClient = createJudoClient) {
  let client = null;
  let clientKey = null;
  // serial -> last snapshot read.
  const snapshots = new Map();

  function clientFor(config) {
    const key = `${config.username}\n${config.password}`;
    if (!client || key !== clientKey) {
      client = createClient({ username: config.username, password: config.password });
      clientKey = key;
      snapshots.clear();
    }
    return client;
  }

  return {
    /** Last snapshots, in the order the cloud listed them. */
    get snapshots() {
      return [...snapshots.values()];
    },

    /** Read the cloud and publish every state. Resolves the snapshots read. */
    async refresh(config) {
      const read = await clientFor(config).listDevices();
      for (const snapshot of read) {
        const previous = snapshots.get(snapshot.serial);
        snapshots.set(snapshot.serial, snapshot);
        try {
          await publishSnapshot(gladys, snapshot, previous, config);
        } catch (err) {
          // Typically a device the user has not added to Gladys yet.
          logger.warn(`Publication failed for ${snapshot.serial}: ${err.message}`);
        }
      }
      return read;
    },

    /** Discovery payload: one device per softener of the account. */
    async discover(config) {
      const read = await clientFor(config).listDevices();
      return read.map((snapshot) => buildDevice(gladys, snapshot));
    },

    externalIdOf: (serial) => softenerIds(gladys, serial).device,
  };
}
