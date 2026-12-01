// Integration configuration, filled in by the user from the manifest
// `config_schema`. Defaults must stay consistent with the manifest defaults
// (checked by test/manifest.test.js).
export const DEFAULT_CONFIG = {
  username: '',
  password: '',
  // Days of salt left under which the `salt_low` trigger fires.
  salt_alert_days: 14,
  // Seconds between two reads of the JUDO cloud.
  poll_frequency: 300,
};

/**
 * Merge the user config with the defaults and force the types (a form can
 * send numbers as strings).
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const num = (key) => {
    const value = Number(raw[key]);
    return Number.isFinite(value) && raw[key] !== '' && raw[key] != null
      ? value
      : DEFAULT_CONFIG[key];
  };
  return {
    username: String(raw.username ?? '').trim(),
    password: String(raw.password ?? ''),
    salt_alert_days: num('salt_alert_days'),
    poll_frequency: Math.max(60, num('poll_frequency')),
  };
}
