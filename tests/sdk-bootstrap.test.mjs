import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../clientscaleiq-config.js', import.meta.url), 'utf8');
async function setup({connect, chat = false}) {
  const statuses = [];
  const elements = Object.fromEntries(['wings-chat-launcher', 'wings-chat', 'wings-chat-teaser', 'chat-live-status'].map(id => [id, {hidden: false}]));
  const form = {querySelectorAll: () => statuses};
  const document = {readyState: 'complete', querySelector: selector => selector === '#inquiry-form' ? form : chat ? {} : null, getElementById: id => elements[id]};
  const window = {};
  vm.runInNewContext(source, {window, document, console, Promise, Set});
  const ready = window.ClientScaleIQ.find(call => call[0] === 'on' && call[1] === 'ready')[2];
  window.ClientScaleIQ.forms = {connect: options => connect(statuses, options)};
  ready();
  await new Promise(resolve => setImmediate(resolve));
  return {window, elements};
}
test('SDK failure preserves inquiry and simulated chat fallback', async () => {
  for (const connect of [() => {}, () => Promise.reject(new Error('unavailable'))]) {
    const {window, elements} = await setup({connect});
    assert.notEqual(window.__CSIQ_INQUIRY_CONNECTED, true);
    assert.notEqual(window.__CSIQ_CHAT_READY, true);
    assert.equal(elements['wings-chat-launcher'].hidden, false);
  }
});
test('SDK only takes over after form and chat are present', async () => {
  const {window, elements} = await setup({connect: statuses => { statuses.push({}); }, chat: true});
  assert.equal(window.__CSIQ_INQUIRY_CONNECTED, true);
  assert.equal(window.__CSIQ_CHAT_READY, true);
  assert.equal(elements['wings-chat-launcher'].hidden, true);
});
test('SDK maps training interest to the ClientScaleIQ goal field key', async () => {
  let options;
  await setup({connect: (statuses, config) => { options = config; statuses.push({}); }});
  assert.equal(options.target, '#inquiry-form');
  assert.equal(options.mapping.cust_1795546410166, '#goal');
});
