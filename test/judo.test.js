import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { JudoAuthError, JudoError, createJudoClient, parseDevice } from '../src/judo.js';
import { RAW_DEVICE, jsonResponse } from './helpers.js';

test('parseDevice normalizes a device, tolerating strings', () => {
  assert.deepEqual(parseDevice(RAW_DEVICE), {
    serial: '12345678',
    name: 'Cellar softener',
    saltPercent: 62,
    saltDays: 40,
    waterTotalM3: 123.456,
    regenerationActive: false,
    regenerationCount: 210,
  });
});

test('parseDevice skips a device without serial and names an unnamed one', () => {
  assert.equal(parseDevice({ name: 'x' }), null);
  assert.equal(parseDevice({ serialnumber: '9' }).name, 'JUDO i-soft 9');
  assert.equal(parseDevice({ serialnumber: '9' }).saltPercent, null);
});

test('the client logs in with the MD5 of the password, then reads the devices', async () => {
  const urls = [];
  const fetchImpl = async (url) => {
    urls.push(url);
    return url.includes('command=login')
      ? jsonResponse({ status: 'ok', token: 'T0K' })
      : jsonResponse({ status: 'ok', data: [RAW_DEVICE] });
  };
  const client = createJudoClient({ username: 'me', password: 'secret', fetchImpl });
  const devices = await client.listDevices();
  assert.equal(devices.length, 1);
  const md5 = createHash('md5').update('secret').digest('hex');
  assert.ok(urls[0].includes(`password=${md5}`));
  assert.ok(!urls.join().includes('password=secret'));
  assert.ok(urls[1].includes('token=T0K'));
});

test('an expired token triggers one new login', async () => {
  let logins = 0;
  let reads = 0;
  const fetchImpl = async (url) => {
    if (url.includes('command=login')) {
      logins += 1;
      return jsonResponse({ status: 'ok', token: `T${logins}` });
    }
    reads += 1;
    return reads === 1
      ? jsonResponse({ status: 'error' })
      : jsonResponse({ status: 'ok', data: [] });
  };
  const client = createJudoClient({ username: 'me', password: 'p', fetchImpl });
  assert.deepEqual(await client.listDevices(), []);
  assert.equal(logins, 2);
});

test('errors are typed and carry no credentials', async () => {
  const missing = createJudoClient({ username: '', password: '' });
  await assert.rejects(missing.listDevices(), JudoAuthError);

  const down = createJudoClient({
    username: 'me',
    password: 'pw',
    fetchImpl: async () => {
      throw new Error('ECONNREFUSED');
    },
  });
  await assert.rejects(
    down.listDevices(),
    (err) => err instanceof JudoError && !/pw/.test(err.message),
  );

  const http500 = createJudoClient({
    username: 'me',
    password: 'pw',
    fetchImpl: async () => jsonResponse({}, 500),
  });
  await assert.rejects(http500.listDevices(), JudoError);
});
