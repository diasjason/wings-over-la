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

function chatFixture(pathname = '/') {
  const timers = [];
  const listeners = {};
  function element() {
    return {
      children: [], attributes: {}, listeners: {}, hidden: false, isConnected: true,
      setAttribute(name, value) { this.attributes[name] = value; },
      getAttribute(name) { return this.attributes[name] ?? null; },
      append(...nodes) { this.children.push(...nodes); },
      appendChild(node) { this.children.push(node); },
      insertBefore(node, before) { this.children.splice(this.children.indexOf(before), 0, node); },
      addEventListener(name, fn) { (this.listeners[name] ||= []).push(fn); },
      click() { for (const fn of this.listeners.click || []) fn(); },
      focus() {},
      matches() { return false; }
    };
  }
  const launcher = element();
  launcher.setAttribute('aria-expanded', 'false');
  const shell = element(); shell.append(launcher);
  const styles = [];
  const root = {
    querySelector(selector) {
      if (selector === '.launcher') return launcher;
      if (selector === '.shell') return shell;
      if (selector === '.wola-greeting') return shell.children.find(child => child.className === 'wola-greeting');
      return null;
    },
    appendChild(node) { styles.push(node); }
  };
  const host = {shadowRoot: root, isConnected: true};
  const document = {
    readyState: 'complete', hidden: false, activeElement: element(), head: element(),
    createElement: element, getElementById: () => null,
    querySelector: selector => selector === '#clientscaleiq-floating-stack [data-csiq-slot="launcher"]' ? host : null,
    addEventListener(name, fn) { (listeners[name] ||= []).push(fn); }
  };
  const window = {};
  vm.runInNewContext(source, {window, document, location: {pathname}, console, Promise, Set,
    setTimeout: (fn, delay) => { timers.push({fn, delay}); }});
  window.ClientScaleIQ.find(call => call[0] === 'on' && call[1] === 'ready')[2]();
  return {launcher, shell, styles, timers, document, listeners};
}

test('SDK greeting appears after 10 seconds and opens the real chat once', () => {
  const f = chatFixture();
  const greeting = f.shell.children.find(child => child.className === 'wola-greeting');
  assert.ok(greeting);
  assert.equal(greeting.hidden, true);
  assert.match(f.styles[0].textContent, /launcher\[aria-expanded="false"\]::after/);
  const timer = f.timers.find(t => t.delay === 10000);
  assert.ok(timer);
  timer.fn();
  assert.equal(greeting.hidden, false);
  let opened = 0;
  f.launcher.addEventListener('click', () => opened++);
  greeting.children[0].click();
  assert.equal(opened, 1);
  assert.equal(greeting.hidden, true);
  timer.fn();
  assert.equal(greeting.hidden, true);
});

test('SDK greeting stays dismissed after the launcher is opened and is omitted on legal pages', () => {
  const f = chatFixture();
  const greeting = f.shell.children.find(child => child.className === 'wola-greeting');
  f.launcher.click();
  f.timers.find(t => t.delay === 10000).fn();
  assert.equal(greeting.hidden, true);
  for (const path of ['/privacy/', '/terms/index.html', '/accessibility/']) {
    const legal = chatFixture(path);
    assert.equal(legal.shell.children.some(child => child.className === 'wola-greeting'), false);
  }
});
