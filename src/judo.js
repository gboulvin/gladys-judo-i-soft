// -----------------------------------------------------------------------------
// Client of the JUDO cloud (myjudo.eu), the service behind the JUDO app.
//
// Only this file knows the wire format: the rest of the integration works with
// the normalized "snapshot" returned by parseDevice(). The HTTP layer is
// injectable (`fetchImpl`) so the tests never touch the network.
//
// ASSUMPTION to verify against a real account: the endpoints and the JSON keys
// of a device (`salt_percent`, `salt_days`, `water_total_l`,
// `regeneration_active`, `regeneration_count`) follow the public behaviour of
// the JUDO portal as documented by community clients; they could not be
// checked here (no account, no network in the tests). Adjust parseDevice() if
// the payload differs: nothing else depends on it.
// -----------------------------------------------------------------------------

import { createHash } from 'node:crypto';

const DEFAULT_BASE_URL = 'https://myjudo.eu/interface/';
const REQUEST_TIMEOUT_MS = 20_000;

export class JudoError extends Error {}
export class JudoAuthError extends JudoError {}

const toNumber = (value) => {
  const number = typeof value === 'string' ? Number(value.replace(',', '.')) : value;
  return typeof number === 'number' && Number.isFinite(number) ? number : null;
};

const toBoolean = (value) => value === true || value === 1 || value === '1' || value === 'true';

/**
 * Normalize one device of the cloud answer.
 * Returns null when it carries no serial number (nothing to key it on).
 */
export function parseDevice(raw) {
  const serial = String(raw?.serialnumber ?? raw?.serial ?? '').trim();
  if (!serial) {
    return null;
  }
  const data = raw.data && typeof raw.data === 'object' ? raw.data : raw;
  const waterLiters = toNumber(data.water_total_l);
  return {
    serial,
    name: String(raw.name ?? '').trim() || `JUDO i-soft ${serial}`,
    saltPercent: toNumber(data.salt_percent),
    saltDays: toNumber(data.salt_days),
    waterTotalM3: waterLiters === null ? null : Math.round(waterLiters) / 1000,
    regenerationActive: toBoolean(data.regeneration_active),
    regenerationCount: toNumber(data.regeneration_count),
  };
}

export function createJudoClient({ username, password, fetchImpl = fetch, baseUrl } = {}) {
  const base = baseUrl ?? DEFAULT_BASE_URL;
  let token = null;

  async function call(params) {
    const url = `${base}?${new URLSearchParams(params)}`;
    let response;
    try {
      response = await fetchImpl(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
    } catch (err) {
      throw new JudoError(`JUDO cloud unreachable: ${err.message}`);
    }
    if (response.status === 401 || response.status === 403) {
      throw new JudoAuthError('JUDO cloud refused the credentials');
    }
    if (!response.ok) {
      throw new JudoError(`JUDO cloud answered HTTP ${response.status}`);
    }
    const body = await response.json();
    if (body?.status && body.status !== 'ok') {
      throw new JudoAuthError(`JUDO cloud answered "${body.status}"`);
    }
    return body;
  }

  async function login() {
    if (!username || !password) {
      throw new JudoAuthError('JUDO account not configured');
    }
    const body = await call({
      group: 'register',
      command: 'login',
      name: 'login',
      user: username,
      // The portal expects the MD5 of the password (never logged).
      password: createHash('md5').update(password).digest('hex'),
      nohash: 'Service',
      role: 'customer',
    });
    if (!body.token) {
      throw new JudoAuthError('JUDO cloud sent no token');
    }
    token = body.token;
  }

  async function fetchDevices() {
    const body = await call({ token, group: 'register', command: 'get device data' });
    return (Array.isArray(body.data) ? body.data : []).map(parseDevice).filter(Boolean);
  }

  return {
    /** Read every softener of the account; logs in again when the token expired. */
    async listDevices() {
      if (!token) {
        await login();
      }
      try {
        return await fetchDevices();
      } catch (err) {
        if (!(err instanceof JudoAuthError)) {
          throw err;
        }
        await login();
        return fetchDevices();
      }
    },
  };
}
