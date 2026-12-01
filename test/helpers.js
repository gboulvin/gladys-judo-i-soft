// Fake JUDO cloud for the tests: no network.
export const RAW_DEVICE = {
  serialnumber: '12345678',
  name: 'Cellar softener',
  data: {
    salt_percent: '62',
    salt_days: 40,
    water_total_l: 123456,
    regeneration_active: 0,
    regeneration_count: 210,
  },
};

export function jsonResponse(body, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}

/** A client double returning the given snapshots in turn (last one repeats). */
export function fakeClientFactory(...rounds) {
  let call = 0;
  const factory = () => ({
    async listDevices() {
      const round = rounds[Math.min(call, rounds.length - 1)];
      call += 1;
      if (round instanceof Error) {
        throw round;
      }
      return round;
    },
  });
  return factory;
}

export const snapshot = (overrides = {}) => ({
  serial: '12345678',
  name: 'Cellar softener',
  saltPercent: 62,
  saltDays: 40,
  waterTotalM3: 123.456,
  regenerationActive: false,
  regenerationCount: 210,
  ...overrides,
});
