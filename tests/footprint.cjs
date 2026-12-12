// Run from the repository root with jsdom 26 installed: node tests/footprint.cjs
const { JSDOM } = require('jsdom'),
  fs = require('node:fs'),
  assert = require('node:assert/strict');
const { test } = require('node:test');
const html = fs.readFileSync('dist/index.html', 'utf8'),
  js = [...html.matchAll(/<script defer src="(.+?\.js)"/g)]
    .map((match) => fs.readFileSync('dist/' + match[1], 'utf8'))
    .join('\n');
const origin = 'https://example.org/';
function start(t, url = '#footprint&mode=prompts') {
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
    assert.equal(
      visible('.comparison') || visible('#newCompare'),
      page === 'compare',
      'comparison visibility',
    );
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
test('Legacy prompt link with 20 daily ChatGPT requests, 1.215 Wh each, 365/12 days per month', (t) => {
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
  const { active, all, text, click, checkFinite, restore } = start(t, '#compare&mode=prompts');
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
    assert.equal($('#mileageContext').hidden, !['carbon', 'air'].includes(k));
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

// Example profile: 8 conversations of 4 short replies per day, one delegated
// task per week and 3 generated images per day.
test('Activity totals include chat replies, agent tasks and images at different frequencies', (t) => {
  const { all, text, click, edit, val, checkFinite } = start(t, '#footprint');
  assert.equal(all('#segments .segment').length, 3);
  for (const label of ['Conversations', 'AI agents', 'Image generation']) {
    assert(text('#segments').includes(label), label);
  }
  assert.match(text('#rangeText'), /\d/);
  assert.equal(val('energy'), '1.09 kWh');
  assert.match(val('carbon'), /^383 g/);
  assert.equal(val('water'), '1.18 L');
  assert.match(val('air'), /^224 mg/);
  click('[data-time=day]');
  assert.equal(val('energy'), '36 Wh');
  click('[data-time=year]');
  assert.equal(val('energy'), '13.1 kWh');
  for (const metric of ['water', 'carbon', 'air', 'energy']) {
    edit('breakMetric', metric);
    assert.equal(all('#segments .segment').length, 3);
    assert.match(text('#wheelNumber'), /\d/);
    checkFinite();
  }
  click('#rangeInfo');
  assert.match(text('#activitySources'), /TokWatt/);
});

test('Car miles compare climate impact and nitrogen oxide emissions separately', (t) => {
  const { click, edit, text, val } = start(t, '#footprint');
  click('#clearActivities');
  click('#addActivity');
  click('[data-add=chat]');
  edit('activityCount', 1);
  edit('frequency', 'month');
  edit('customRate', 467650); // 467.65 kWh before display rounding
  click('#saveActivity');

  assert.equal(val('carbon'), '164 kg CO₂e');
  assert.equal(text('#carbonEquivalent'), '488 miles');
  assert.match(text('.card.carbon'), /climate impact/i);
  assert.match(text('.card.carbon'), /gas car/i);
  assert.equal(val('air'), '95.9 g NOₓ');
  assert.equal(text('#airEquivalent'), '710 miles');
  assert.match(text('.card.air'), /NOₓ emissions/i);
  assert.match(text('.card.air'), /gas car/i);
  click('#drivingNote summary');
  assert.equal(text('#carbonDistance'), '488 miles');
  assert.equal(text('#airDistance'), '710 miles');
  click('[data-time=year]');
  for (const k of ['carbon', 'air']) {
    assert.equal(text('#' + k + 'Distance'), text('#' + k + 'Equivalent'));
    assert.doesNotMatch(text('#' + k + 'Distance'), /^(488|710) miles$/);
  }
});

test('The driving comparison explanation appears only alongside nonzero impact cards', (t) => {
  const { $, click, text, nav, edit } = start(t, '#footprint');
  const note = $('details#drivingNote');
  assert(!note.hidden);
  click('#drivingNote summary');
  assert(note.open);
  assert.match(text('#drivingNote'), /nitrogen oxides/i);
  assert.match(text('#drivingNote'), /different proportions/i);
  nav('compare');
  assert(note.hidden);
  nav('scale');
  assert(!note.hidden);
  edit('users', 0);
  assert(note.hidden);
  nav('footprint');
  assert(!note.hidden);
  click('#clearActivities');
  assert(note.hidden);
});

test('Editable conversation length, independent agent sessions and model metadata survive sharing', (t) => {
  const { $, click, edit, val, all, restore, checkFinite } = start(t, '#footprint');
  click('[data-time=day]');
  click('[data-edit=chat]');
  edit('activityCount', 2);
  edit('level', '0');
  edit('repeat', 3);
  edit('appName', 'chatgpt');
  const model = all('#appModel option').find((o) => /Astra/.test(o.textContent));
  assert(model);
  edit('appModel', model.value);
  click('#saveActivity');
  assert.equal(val('energy'), '27.1 Wh'); // 2 × 3 × .34 + 150/7 + 3 × 1.223
  click('[data-edit=agent]');
  edit('level', '1');
  edit('frequency', 'day');
  edit('appName', 'codex');
  click('#saveActivity');
  assert.equal(val('energy'), '326 Wh'); // 320.5 Wh session and unchanged chat and image use
  const copy = restore();
  assert.equal(copy.val('energy'), val('energy'));
  copy.click('[data-edit=chat]');
  assert.equal(copy.$('#appName').value, 'chatgpt');
  assert.equal(copy.$('#appModel').value, model.value);
  assert.equal(copy.$('#repeat').value, '3');
  checkFinite();
});

test('Custom energy rates replace the activity benchmark, including explicit zero', (t) => {
  const { click, edit, val, restore, checkFinite } = start(t, '#footprint');
  click('[data-time=day]');
  for (const [key, rate] of [
    ['agent', 0],
    ['image', 0],
    ['chat', 2.5],
  ]) {
    click('[data-edit=' + key + ']');
    edit('customRate', rate);
    click('#saveActivity');
  }
  // Custom Wh per conversation already includes replies.
  assert.equal(val('energy'), '20 Wh');
  const copy = restore();
  assert.equal(copy.val('energy'), '20 Wh');
  copy.click('[data-edit=agent]');
  assert.equal(copy.$('#customRate').value, '0');
  click('[data-edit=chat]');
  edit('customRate', '');
  click('#saveActivity');
  assert.equal(val('energy'), '10.9 Wh');
  checkFinite();
});

test('Add a research proxy, change assumed calls, then remove the report', (t) => {
  const { $, all, text, click, edit, val, checkFinite } = start(t, '#footprint');
  click('[data-time=day]');
  const before = val('energy');
  click('#addActivity');
  click('[data-add=research]');
  assert.match(text('#activityForm'), /proxy/i);
  edit('activityCount', 2);
  edit('frequency', 'day');
  edit('repeat', 5);
  click('#saveActivity');
  assert.equal(val('energy'), '83.4 Wh'); // 35.98 + 2 × 5 × 4.742
  assert.equal(all('#segments .segment').length, 4);
  click('[data-edit=research]');
  click('#removeActivity');
  assert.equal(all('#segments .segment').length, 3);
  assert.equal(val('energy'), before);
  checkFinite();
});

test('An empty profile can be restored and rebuilt with workload-specific units', (t) => {
  const { w, click, edit, val, restore, checkFinite } = start(t, '#footprint');
  w.confirm = () => true;
  click('#clearActivities');
  assert.match(val('energy'), /^0 /);
  checkFinite();
  const empty = restore();
  assert.match(empty.val('energy'), /^0 /);
  click('[data-time=day]');
  for (const [key, count, expected] of [
    ['video', 0.5, '742 Wh'],
    ['code', 2, '770 Wh'],
    ['reason', 1, '775 Wh'],
  ]) {
    click('#addActivity');
    click('[data-add=' + key + ']');
    edit('activityCount', count);
    edit('frequency', 'day');
    if (key === 'code') edit('repeat', 6);
    click('#saveActivity');
    assert.equal(val('energy'), expected);
    checkFinite();
  }
});

test('Scale and token views preserve the activity profile', (t) => {
  const { click, nav, edit, val, all, checkFinite } = start(t, '#footprint');
  const personal = val('energy');
  nav('scale');
  click('[data-scope=City]');
  edit('users', 100);
  assert.equal(val('energy'), '109 kWh');
  edit('users', 0);
  assert.match(val('energy'), /^0 /);
  checkFinite();
  nav('footprint');
  assert.equal(val('energy'), personal);
  click('#useTokens');
  edit('amount', 1000000);
  edit('period', 'month');
  assert.equal(val('energy'), '308 Wh');
  click('#returnActivities');
  assert.equal(val('energy'), personal);
  assert.equal(all('#segments .segment').length, 3);
});

test('Provider comparison includes dedicated agent tools and keeps energy rates separate', (t) => {
  const { w, $, all, nav, edit, checkFinite } = start(t, '#footprint');
  nav('compare');
  assert(!$('#newCompare').closest('[hidden]'));
  const agent = all('#cvActivity option').find((o) => /agent/i.test(o.textContent));
  assert(agent);
  edit('cvActivity', agent.value);
  const panels = all('#cvPanels .cv-panel');
  assert.equal(panels.length, 2);
  assert.match(panels[0].querySelector('[data-cv=product]').textContent, /Codex/);
  const output = (p) => p.querySelector('.cv-results').textContent;
  const a = output(panels[0]),
    b = output(panels[1]);
  const custom = panels[0].querySelector('[data-cv=custom]');
  custom.value = '30';
  custom.dispatchEvent(new w.Event('input', { bubbles: true }));
  custom.dispatchEvent(new w.Event('change', { bubbles: true }));
  assert.notEqual(output($('#cvPanels .cv-panel')), a);
  assert.equal(output(all('#cvPanels .cv-panel')[1]), b);
  checkFinite();
});

test('New visits start on the activity dashboard with both stylesheets and can undo a clear', (t) => {
  const { $, d, all, click, val, active } = start(t, '/');
  active('footprint');
  assert.equal($('#profile').hidden, false);
  assert.equal(all('#myActivities .activity-row').length, 3);
  assert.match($('#segments small').textContent, /Wh/);
  const energy = val('energy');
  click('#clearActivities');
  assert.equal(all('#myActivities .activity-row').length, 0);
  assert.equal($('#clearActivities').hidden, false);
  click('#clearActivities');
  assert.equal(val('energy'), energy);
  for (const link of all('link[rel="stylesheet"]')) {
    const style = d.createElement('style');
    style.textContent = fs.readFileSync('dist/' + link.getAttribute('href'), 'utf8');
    d.head.append(style);
    assert(style.sheet?.cssRules.length > 10);
  }
  assert.equal(d.styleSheets.length, 2);
});
test('The activity CSV contains individual uses and all four metrics with matching totals', async (t) => {
  const { click, w } = start(t, '/');
  let blob;
  w.URL.createObjectURL = (b) => {
    blob = b;
    return 'blob:test';
  };
  w.URL.revokeObjectURL = () => {};
  const original = w.HTMLAnchorElement.prototype.click;
  w.HTMLAnchorElement.prototype.click = function () {
    if (!this.download) return original.call(this);
  };
  click('#download');
  assert(blob);
  const f = new w.FileReader();
  const csv = await new Promise((resolve, reject) => {
    f.onload = () => resolve(f.result);
    f.onerror = reject;
    f.readAsText(blob);
  });
  assert.match(csv, /AI agents/);
  const table = csv
    .split('\r\n')
    .slice(0, 5)
    .map((line) => line.slice(1, -1).split('","'));
  assert.equal(table[4][0], 'Total');
  for (const metric of [9, 10, 11, 12, 13, 14, 15]) {
    const sum = table.slice(1, 4).reduce((total, r) => total + Number(r[metric]), 0);
    assert(sum > 0 && Math.abs(sum - Number(table[4][metric])) < 0.000001, table[0][metric]);
  }
});
test('Shared comparisons keep the chosen workload and independent overrides', (t) => {
  const { w, $, edit, nav, text, restore } = start(t, '/');
  nav('compare');
  edit('cvActivity', 'agent');
  const input = $('#cvPanels [data-cv=custom]');
  input.value = '45';
  input.dispatchEvent(new w.Event('input', { bubbles: true }));
  const copy = restore();
  copy.active('compare');
  assert.equal(copy.$('#cvActivity').value, 'agent');
  assert.equal(copy.$('#cvPanels [data-cv=custom]').value, '45');
  assert.equal(copy.text('#cvPanels .cv-results'), text('#cvPanels .cv-results'));
  copy.click('#cvPanels .cv-apply');
  copy.active('footprint');
  copy.click('[data-edit=agent]');
  assert.equal(copy.$('#customRate').value, '45');
  copy.edit('level', 1);
  assert.equal(copy.$('#customRate').value, '');
});
