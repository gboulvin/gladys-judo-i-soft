// -----------------------------------------------------------------------------
// Device type: JUDO i-soft water softener (one device per serial number).
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
} from '@gladysassistant/integration-sdk';

export const DEVICE_TYPE = 'softener';

export const FEATURE = {
  SALT_LEVEL: 'salt-level',
  SALT_DAYS: 'salt-days',
  WATER_TOTAL: 'water-total',
  REGENERATING: 'regenerating',
  REGENERATIONS: 'regenerations',
};

// Scene trigger keys fired from here (declared in the manifest).
export const REGENERATION_STARTED_TRIGGER = 'regeneration_started';
export const SALT_LOW_TRIGGER = 'salt_low';

// An unchanged value is re-sent every 30 minutes so it stays recently dated.
const HEARTBEAT_MS = 30 * 60 * 1000;

// The external id is built on the serial number, never on the name.
export const softenerIds = (gladys, serial) => gladys.externalIds(DEVICE_TYPE, serial);

export function buildDevice(gladys, snapshot) {
  const ids = softenerIds(gladys, snapshot.serial);
  const sensor = (key, name, category, type, min, max, unit) => ({
    name,
    external_id: ids.feature(key),
    category,
    type,
    ...(unit ? { unit } : {}),
    min,
    max,
    read_only: true,
    has_feedback: false,
    keep_history: true,
  });
  return {
    name: snapshot.name,
    external_id: ids.device,
    // Refreshed by the integration's own timer (one cloud call for all).
    should_poll: false,
    features: [
      sensor(
        FEATURE.SALT_LEVEL,
        'Salt level',
        DEVICE_FEATURE_CATEGORIES.LEVEL_SENSOR,
        DEVICE_FEATURE_TYPES.LEVEL_SENSOR.LIQUID_LEVEL_PERCENT,
        0,
        100,
        DEVICE_FEATURE_UNITS.PERCENT,
      ),
      sensor(
        FEATURE.SALT_DAYS,
        'Salt autonomy',
        DEVICE_FEATURE_CATEGORIES.DURATION,
        DEVICE_FEATURE_TYPES.DURATION.INTEGER,
        0,
        9999,
        DEVICE_FEATURE_UNITS.DAYS,
      ),
      sensor(
        FEATURE.WATER_TOTAL,
        'Water counter',
        DEVICE_FEATURE_CATEGORIES.COUNTER_SENSOR,
        DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
        0,
        100000000,
        DEVICE_FEATURE_UNITS.CUBIC_METER,
      ),
      sensor(
        FEATURE.REGENERATING,
        'Regeneration running',
        DEVICE_FEATURE_CATEGORIES.SWITCH,
        DEVICE_FEATURE_TYPES.SWITCH.BINARY,
        0,
        1,
      ),
      sensor(
        FEATURE.REGENERATIONS,
        'Regeneration count',
        DEVICE_FEATURE_CATEGORIES.COUNTER_SENSOR,
        DEVICE_FEATURE_TYPES.SENSOR.INTEGER,
        0,
        1000000,
      ),
    ],
  };
}

/**
 * Publish a snapshot and fire the scene triggers its changes call for.
 * `previous` is the snapshot of the last read (undefined on the first one:
 * no event then, so a restart does not replay an old situation).
 */
export async function publishSnapshot(gladys, snapshot, previous, config) {
  const ids = softenerIds(gladys, snapshot.serial);
  const values = [
    [FEATURE.SALT_LEVEL, snapshot.saltPercent],
    [FEATURE.SALT_DAYS, snapshot.saltDays],
    [FEATURE.WATER_TOTAL, snapshot.waterTotalM3],
    [FEATURE.REGENERATING, snapshot.regenerationActive ? 1 : 0],
    [FEATURE.REGENERATIONS, snapshot.regenerationCount],
  ];
  const states = values
    .filter(([, state]) => state !== null)
    .map(([key, state]) => ({ device_feature_external_id: ids.feature(key), state }));
  await gladys.publishChangedStates(states, { heartbeat: HEARTBEAT_MS });

  if (!previous) {
    return;
  }
  if (snapshot.regenerationActive && !previous.regenerationActive) {
    await gladys.publishSceneEvent(REGENERATION_STARTED_TRIGGER, { device: ids.device });
  }
  const threshold = config.salt_alert_days;
  const low = (s) => s.saltDays !== null && s.saltDays < threshold;
  if (low(snapshot) && !low(previous)) {
    await gladys.publishSceneEvent(SALT_LOW_TRIGGER, {
      device: ids.device,
      salt_days: snapshot.saltDays,
    });
  }
}
