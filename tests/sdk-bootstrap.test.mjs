import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../clientscaleiq-config.js', import.meta.url), 'utf8');
async function setup({connect, chat = false}) {
  const statuses = [];
  const styles = [];
  const elements = Object.fromEntries(['wings-chat-launcher', 'wings-chat', 'wings-chat-teaser', 'chat-live-status'].map(id => [id, {hidden: false}]));
  const form = {querySelectorAll: () => statuses};
  const shadowRoot = {querySelector: () => null, appendChild: node => styles.push(node)};
  const document = {readyState: 'complete', head: {appendChild: node => styles.push(node)}, createElement: () => ({setAttribute() {}}), querySelector: selector => selector === '#inquiry-form' ? form : chat ? {shadowRoot} : null, getElementById: id => elements[id]};
  const window = {};
  vm.runInNewContext(source, {window, document, console, Promise, Set});
  const ready = window.ClientScaleIQ.find(call => call[0] === 'on' && call[1] === 'ready')[2];
  window.ClientScaleIQ.forms = {connect: options => connect(statuses, options)};
  ready();
  await new Promise(resolve => setImmediate(resolve));
  return {window, elements, styles};
}
test('SDK failure preserves inquiry fallback without showing simulated chat', async () => {
  for (const connect of [() => {}, () => Promise.reject(new Error('unavailable'))]) {
    const {window, styles} = await setup({connect});
    assert.notEqual(window.__CSIQ_INQUIRY_CONNECTED, true);
    assert.notEqual(window.__CSIQ_CHAT_READY, true);
    assert.match(styles[0].textContent, /#wings-chat-launcher/);
    assert.match(styles[0].textContent, /display: none !important/);
  }
});
test('SDK only takes over after form and chat are present', async () => {
  const {window, elements, styles} = await setup({connect: statuses => { statuses.push({}); }, chat: true});
  assert.equal(window.__CSIQ_INQUIRY_CONNECTED, true);
  assert.equal(window.__CSIQ_CHAT_READY, true);
  assert.equal(elements['wings-chat-launcher'].hidden, true);
  assert.match(styles[1].textContent, /\.panel/);
});
test('SDK maps training interest to the ClientScaleIQ goal field key', async () => {
  let options;
  await setup({connect: (statuses, config) => { options = config; statuses.push({}); }});
  assert.equal(options.target, '#inquiry-form');
  assert.equal(options.mapping.cust_1795546410166, '#goal');
});
