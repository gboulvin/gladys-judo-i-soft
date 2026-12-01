import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createSoftenerService } from '../src/devices/index.js';
import { buildDevice } from '../src/devices/softener.js';
import { normalizeConfig } from '../src/config.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { fakeClientFactory, snapshot } from './helpers.js';

const config = normalizeConfig({ username: 'me', password: 'pw' });

test('normalizeConfig applies defaults, types and the one-minute floor', () => {
  const c = normalizeConfig({ salt_alert_days: '7', poll_frequency: '10' });
  assert.equal(c.salt_alert_days, 7);
  assert.equal(c.poll_frequency, 60);
  assert.equal(normalizeConfig().salt_alert_days, 14);
});

test('Gladys accepts the discovery payload, every feature fully described', async () => {
  const gladys = createFakeGladys();
  const service = createSoftenerService(gladys, fakeClientFactory([snapshot()]));
  const devices = await service.discover(config);
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(gladys.fake.discoveredDevices.length, 1);
  assert.match(devices[0].external_id, /12345678/);
  for (const feature of devices[0].features) {
    assert.ok(feature.name);
    assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max));
    assert.ok(feature.min <= feature.max);
    assert.equal(typeof feature.read_only, 'boolean');
    assert.equal(typeof feature.has_feedback, 'boolean');
  }
});

test('the external id depends on the serial number, not on the name', () => {
  const gladys = createFakeGladys();
  const a = buildDevice(gladys, snapshot({ name: 'A' }));
  const b = buildDevice(gladys, snapshot({ name: 'B' }));
  assert.equal(a.external_id, b.external_id);
});

test('refresh publishes the states and fires no event on the first read', async () => {
  const gladys = createFakeGladys();
  const service = createSoftenerService(gladys, fakeClientFactory([snapshot({ saltDays: 3 })]));
  await service.refresh(config);
  assert.ok(gladys.fake.states.length >= 5);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('a regeneration start and a salt drop each fire one event', async () => {
  const gladys = createFakeGladys();
  const service = createSoftenerService(
    gladys,
    fakeClientFactory(
      [snapshot()],
      [snapshot({ regenerationActive: true, saltDays: 10 })],
      [snapshot({ regenerationActive: true, saltDays: 9 })],
    ),
  );
  await service.refresh(config);
  await service.refresh(config);
  await service.refresh(config);
  const keys = gladys.fake.sceneEvents.map((e) => e.key);
  assert.deepEqual(keys.sort(), ['regeneration_started', 'salt_low']);
  const low = gladys.fake.sceneEvents.find((e) => e.key === 'salt_low');
  assert.equal(low.data.salt_days, 10);
});

test('a failing cloud makes refresh reject', async () => {
  const gladys = createFakeGladys();
  const service = createSoftenerService(gladys, fakeClientFactory(new Error('down')));
  await assert.rejects(service.refresh(config), /down/);
});

test('the refresh_softeners scene action returns the declared output', async () => {
  const gladys = createFakeGladys();
  const service = createSoftenerService(gladys, fakeClientFactory([snapshot()]));
  const out = await SCENE_ACTIONS.refresh_softeners(gladys, { service, config });
  assert.deepEqual(out, { devices: 1 });
});
