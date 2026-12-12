// Run from the repository root with jsdom 26 installed: node tests/footprint.cjs
const { JSDOM } = require('jsdom'),
  fs = require('node:fs'),
  assert = require('node:assert/strict');
const { test } = require('node:test');
const html = fs.readFileSync('dist/index.html', 'utf8'),
  js = fs.readFileSync('dist/app.js', 'utf8');
const origin = 'https://example.org/';
function start(t, url = origin) {
  const doc = new JSDOM(html, { url: new URL(url, origin).href, runScripts: 'outside-only' });
  const w = doc.window,
    d = w.document,
    errors = [];
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  w.HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  w.addEventListener('error', (event) => {
    errors.push(event.error || event.message);
    event.preventDefault();
  });
  t.after(() => {
    w.close();
    assert.deepEqual(errors, [], 'page errors: ' + errors.join(', '));
  });
  w.eval(js);
  const $ = (sel) => {
    const node = d.querySelector(sel);
    assert(node, 'missing ' + sel);
    return node;
  };
  const all = (sel) => Array.from(d.querySelectorAll(sel));
  const text = (sel) => $(sel).textContent.trim().replace(/\s+/g, ' ');
  const click = (sel) => $(sel).click();
  function edit(id, value, type) {
    const el = $('#' + id);
    el.value = String(value);
    el.dispatchEvent(
      new w.Event(type || (el.tagName === 'SELECT' ? 'change' : 'input'), { bubbles: true }),
    );
  }
  const val = (k) => text('#' + k + 'Value');
  const amount = () => Number($('#amount').value.replaceAll(',', ''));
  const nav = (page) => click('.views [data-page=' + page + ']');
  function active(page) {
    assert.equal($('.views [aria-current=page]').dataset.page, page);
    const visible = (sel) => !$(sel).closest('[hidden]');
    assert.equal(visible('#learnSection'), page === 'learn', 'learn visibility');
    assert.equal(visible('.comparison'), page === 'compare', 'comparison visibility');
    if (page === 'footprint' || page === 'scale') assert(visible('.cards'));
  }
  function restore() {
    click('.share');
    assert($('#sharing').open);
    const url = $('#link').value;
    assert(url.startsWith(origin + '#'), 'absolute share link');
    const copy = start(t, url);
    click('#sharing .close');
    return copy;
  }
  const checkFinite = () => assert.doesNotMatch(text('main'), /NaN|undefined|Infinity/);
  return { w, d, $, all, text, click, edit, val, amount, nav, active, restore, checkFinite };
}
test('Default 20 daily ChatGPT requests, 1.215 Wh each, 365/12 days per month', (t) => {
  const { d, $, all, val, click, amount, active, checkFinite } = start(t);
  active('footprint');
  assert.equal($('#product').value, '0');
  assert.equal(amount(), 20);
  assert.equal($('#period').value, 'day');
  assert.equal(val('energy'), '739 Wh');
  assert.match(val('carbon'), /^258 g/);
  assert.match(val('water'), /^798 mL/);
  assert.match(val('air'), /^152 mg/);
  click('[data-time=day]');
  assert.equal(val('energy'), '24.3 Wh');
  click('[data-time=year]');
  assert.equal(val('energy'), '8.87 kWh');
  click('[data-time=month]');
  assert.equal(val('energy'), '739 Wh');
  assert.equal(d.querySelector('[d=undefined]'), null);
  const ids = all('[id]').map((e) => e.id);
  assert.equal(ids.length, new Set(ids).size);
  checkFinite();
});
test('Product selection, counter, weekly rate, share link and reset', (t) => {
  const { $, click, edit, amount, val, restore, checkFinite } = start(t);
  click('#plus');
  assert(amount() > 20);
  click('#minus');
  assert.equal(amount(), 20);
  edit('product', 1);
  assert.equal(val('energy'), '1.82 kWh');
  edit('product', 4);
  assert.equal(val('energy'), '146 Wh');
  click('.advanced');
  assert($('#settings').open);
  assert.equal($('#referenceMessage').hidden, false);
  click('#settings .close');
  edit('period', 'week');
  edit('amount', 70);
  assert.equal(val('energy'), '73 Wh');
  const copy = restore();
  copy.active('footprint');
  assert.equal(copy.val('energy'), val('energy'));
  assert.equal(copy.amount(), 70);
  assert.equal(copy.$('#period').value, 'week');
  assert.equal(copy.$('#product').value, '4');
  click('#reset');
  assert.equal(val('energy'), '739 Wh');
  checkFinite();
});
test('Token mode, custom rates and zero usage', (t) => {
  const { click, edit, amount, val, restore, checkFinite } = start(t);
  click('#toggle');
  edit('period', 'month');
  edit('amount', 1000000);
  assert.equal(amount(), 1e6);
  assert.equal(val('energy'), '308 Wh');
  click('.advanced');
  edit('grid', 'Texas (ERCT)');
  edit('ratio', 100);
  click('#assumptions .solid');
  assert.equal(val('energy'), '600 Wh');
  assert.match(val('carbon'), /^200 g/);
  const copy = restore();
  assert.equal(copy.amount(), 1e6);
  assert.equal(copy.val('energy'), val('energy'));
  assert.equal(copy.val('carbon'), val('carbon'));
  edit('amount', 0);
  assert.match(val('energy'), /^0 /);
  click('#minus');
  assert(amount() >= 0);
  checkFinite();
});
test('Group scales and share restore', (t) => {
  const { nav, active, click, edit, val, $, restore, checkFinite } = start(t);
  nav('scale');
  active('scale');
  for (const scope of ['Company', 'Product', 'City', 'State', 'Industry', 'Personal']) {
    click('[data-scope=' + scope + ']');
    assert.equal($('[data-scope=' + scope + ']').getAttribute('aria-pressed'), 'true');
    checkFinite();
  }
  click('[data-scope=City]');
  edit('users', 100);
  edit('name', 'Riverside & Hill');
  assert.equal(val('energy'), '73.9 kWh');
  const copy = restore();
  copy.active('scale');
  assert.equal(copy.$('#users').value, '100');
  assert.equal(copy.$('#name').value, $('#name').value);
  assert.equal(copy.val('energy'), val('energy'));
  nav('footprint');
  active('footprint');
  assert.equal(val('energy'), '739 Wh');
});
test('Compare direct route, chart controls and share restore', (t) => {
  const { active, all, text, click, checkFinite, restore } = start(t, '#compare');
  active('compare');
  assert.equal(all('#chart button').length, 5);
  for (const k of ['energy', 'carbon', 'water', 'air']) {
    click('[data-metric=' + k + ']');
    assert.match(text('#chart'), /Gemini/);
    checkFinite();
  }
  const copy = restore();
  copy.active('compare');
  assert.equal(copy.text('#chart'), text('#chart'));
});
test('Legacy compare link preserves 1M monthly tokens', (t) => {
  const { active, amount, $, text, checkFinite } = start(
    t,
    '#compare&tokens=1000000&period=month&time=month',
  );
  active('compare');
  assert.equal(amount(), 1000000);
  assert.equal($('#period').value, 'month');
  assert.match(text('#prompts'), /500/);
  assert.match(text('#chart'), /ChatGPT/);
  checkFinite();
});
test('Learn direct route and sources', (t) => {
  const { active, all, $, click, nav } = start(t, '#learn');
  active('learn');
  assert.equal(all('.learn-story').length, 4);
  for (const id of ['methods', 'equivalents', 'basis']) {
    click('#learnSection [data-open=' + id + ']');
    assert($('#' + id).open);
    click('#' + id + ' .close');
    assert(!$('#' + id).open);
  }
  nav('footprint');
  active('footprint');
  nav('compare');
  active('compare');
  nav('learn');
  active('learn');
});
test('Savings, comparison assumptions, dialogs and exports', async (t) => {
  const { w, click, edit, val, text, $, nav, all, checkFinite, restore } = start(t);
  assert.match(text('#savings'), /185 Wh/);
  edit('scenario', 'short');
  assert.match(text('#savings'), /482 Wh/);
  edit('scenario', 'light');
  assert.match(text('#savings'), /389 Wh/);
  for (const k of ['energy', 'carbon', 'water', 'air']) {
    click('.card.' + k);
    assert($('#details').open);
    assert.equal($('#waterStats').hidden, k !== 'water');
    assert(text('#explanation').includes(val(k)));
    click('#details .close');
  }
  let exportData;
  w.URL.createObjectURL = (obj) => {
    exportData = obj;
    return 'blob:mock';
  };
  const original = w.HTMLAnchorElement.prototype.click;
  w.HTMLAnchorElement.prototype.click = function () {
    if (!this.download) return original.call(this);
  };
  click('#download');
  assert(exportData.size > 300);
  nav('compare');
  click('.product-row');
  edit('variant', 1);
  click('#done');
  assert.match(text('#chart'), /GPT-4.1/);
  click('.advanced');
  edit('size', 0);
  edit('water', 0);
  click('#assumptions .solid');
  click('[data-metric=water]');
  assert(all('.track span').every((x) => x.style.width === '0%'));
  click('#download');
  assert(exportData.size > 900);
  const copy = restore();
  assert.equal(copy.text('#chart'), text('#chart'));
  nav('footprint');
  assert.equal(val('energy'), '530 Wh');
  assert.equal(val('water'), '0 L');
  checkFinite();
});
test('Scale values, all product variants, three sizes, chart metrics and boundaries', (t) => {
  const { click, nav, edit, all, val, checkFinite, restore, text, $ } = start(t);
  nav('compare');
  for (const n of [0, 1, 2]) {
    click('.advanced');
    edit('size', n);
    click('#assumptions .solid');
    for (const row of all('.product-row')) {
      row.click();
      for (const opt of all('#variant option')) {
        edit('variant', opt.value);
        checkFinite();
      }
      click('#done');
    }
  }
  nav('scale');
  click('[data-scope=Industry]');
  edit('users', 10000000000);
  edit('amount', '1000000000000');
  click('[data-time=year]');
  checkFinite();
  const copy = restore();
  assert.equal(copy.val('energy'), val('energy'));
  for (const mode of ['prompts', 'tokens']) {
    if (mode === 'tokens') click('#toggle');
    for (const period of ['day', 'week', 'month', 'year']) {
      edit('period', period);
      edit('amount', 0);
      assert.equal(val('water'), '0 L');
      checkFinite();
      edit('amount', 1);
      checkFinite();
    }
  }
});
test('Local assets and CSS selectors load, state stays private on Learn share', (t) => {
  const { w, d, nav, click, $, all, edit } = start(t);
  const sheet = d.createElement('style');
  const css = fs.readFileSync('dist/styles.css', 'utf8');
  sheet.textContent = css;
  d.head.appendChild(sheet);
  assert(sheet.sheet.cssRules.length > 100);
  for (const node of all('img,script[src],link[rel=icon],link[rel=stylesheet]'))
    assert(fs.existsSync('dist/' + (node.getAttribute('src') || node.getAttribute('href'))));
  for (const m of css.matchAll(/url\(([^)]*)\)/g))
    assert(fs.existsSync('dist/' + m[1].replaceAll(/['"]/g, '')));
  assert.equal(w.getComputedStyle($('.cards')).display, 'grid');
  nav('scale');
  edit('name', 'Private test');
  nav('learn');
  click('.share');
  assert.equal($('#link').value, origin + '#learn');
});
test('Toggle between input modes without losing amounts', (t) => {
  const { edit, click, amount, restore } = start(t);
  click('#toggle');
  edit('amount', 500);
  click('#toggle');
  assert.equal(amount(), 1);
  click('#toggle');
  assert.equal(amount(), 500);
  const copy = restore();
  copy.click('#toggle');
  copy.click('#toggle');
  assert.equal(copy.amount(), 500);
});
