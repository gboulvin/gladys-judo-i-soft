import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createSoftenerService } from '../src/devices/index.js';
import { buildDevice } from '../src/devices/softener.js';
import { SOFTENER_STATUS_WIDGET, WIDGETS } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { fakeClientFactory, snapshot } from './helpers.js';

const config = normalizeConfig({ username: 'me', password: 'pw' });
const widget = WIDGETS[SOFTENER_STATUS_WIDGET];
const request = (gladys, service) => ({ gladys, service, config, settings: {}, language: 'en' });

test('the widget content is valid, with live tiles on published features', async () => {
  const gladys = createFakeGladys();
  const service = createSoftenerService(gladys, fakeClientFactory([snapshot()]));
  await service.refresh(config);
  const content = await widget.get(gladys, request(gladys, service));
  assert.deepEqual(validateWidgetContent(content), []);
  const published = new Set(buildDevice(gladys, snapshot()).features.map((f) => f.external_id));
  const tiles = content.components.filter((c) => c.type === 'value');
  assert.equal(tiles.length, 3);
  for (const tile of tiles) {
    assert.ok(published.has(tile.device_feature));
  }
});

test('the widget explains itself before any read, and stays valid', async () => {
  const gladys = createFakeGladys();
  const service = createSoftenerService(gladys, fakeClientFactory([]));
  const content = await widget.get(gladys, request(gladys, service));
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components[0].type, 'text');
});

test('the refresh button reads the cloud; an unknown action is refused', async () => {
  const gladys = createFakeGladys();
  const service = createSoftenerService(gladys, fakeClientFactory([snapshot()]));
  const toast = await widget.action(gladys, { actionKey: 'refresh', service, config });
  assert.match(toast.en, /1 softener/);
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', service, config }));
});
