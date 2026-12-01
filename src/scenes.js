// Scene actions: operations a scene places in a scene, keyed like the manifest
// `scene_actions`. Scene TRIGGERS are fired by src/devices/softener.js.
import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Reads the cloud now; the declared output tells how many softeners answered.
  async refresh_softeners(gladys, { service, config }) {
    logger.info('Scene action refresh_softeners');
    const read = await service.refresh(config);
    return { devices: read.length };
  },
};
