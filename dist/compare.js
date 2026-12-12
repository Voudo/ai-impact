const compareView = (() => {
  const labels = {
    energy: 'Energy',
    carbon: 'Carbon emissions',
    water: 'Cooling water',
    air: 'Air pollution',
  };
  const auto = { id: 'auto', name: 'Any product', provider: 'Unspecified', models: [] };
  const q = (s) => document.querySelector('#newCompare ' + s);
  const list = (key) => catalog.filter((p) => p.id !== 'auto' && p.activities.includes(key));
  const find = (key, id) => list(key).find((p) => p.id === id) || auto;
  const models = (p, key) => p.modelsByActivity?.[key] || p.models;
  const link = (p, key) => p.sourcesByActivity?.[key] || p.source;
  const number = (n) => n.toLocaleString('en-US', { maximumSignificantDigits: 5 });
  const bound = (x, limit, fallback) => (Number.isFinite(x) && x >= 0 && x <= limit ? x : fallback);
  const units = (count, unit) =>
    count === 1
      ? unit
      : unit.endsWith('y') && !/[aeiou]y$/.test(unit)
        ? unit.slice(0, -1) + 'ies'
        : unit + 's';
  const panelNames = ['A', 'B'];
  let rows = [],
    row,
    mode,
    selectedKey = '',
    panels = [],
    sides = [],
    pending = null;
  const byActivity = new Map();
  const rateLabel = () =>
    row.key === 'research' || row.key === 'code' ? 'Activity proxy' : 'Activity estimate';

  function clean(raw, key) {
    const product = find(key, raw?.product);
    const grid = typeof raw?.grid === 'string' && Object.hasOwn(grids, raw.grid) ? raw.grid : null;
    return {
      product: product.id,
      model: models(product, key).includes(raw?.model) ? raw.model : '',
      custom: bound(raw?.custom, 1000000000, null),
      grid,
      water: bound(raw?.water, 1000, null),
      carbon: grid === 'Custom' ? bound(raw?.carbon, 10000, null) : null,
      air: grid === 'Custom' ? bound(raw?.air, 1000, null) : null,
    };
  }
  function defaultsFor(activity) {
    const choices = list(activity.key);
    const first = find(activity.key, activity.product);
    const a = first === auto ? choices[0] || auto : first;
    const b =
      choices.find((p) => p.provider !== a.provider) || choices.find((p) => p.id !== a.id) || auto;
    // Never transfer a user-entered rate to a product they did not assign it to.
    const left = activity.custom != null && first === auto ? auto : a;
    return [
      clean({ product: left.id, model: activity.model, custom: activity.custom }, activity.key),
      clean({ product: b.id }, activity.key),
    ];
  }
  function effective(side) {
    const grid = side.grid ?? state.grid;
    const [gCarbon, gAir] = grids[grid] || [];
    const carbon = gCarbon ?? side.carbon ?? state.carbon;
    const air = gAir ?? side.air ?? state.air;
    const water = side.water ?? state.water;
    const rate = side.custom ?? row.rate;
    const energy = (row.units * rate) / 1000;
    return {
      grid,
      carbon,
      air,
      water,
      rate,
      totals: { energy, carbon: energy * carbon, water: energy * water, air: energy * air },
    };
  }
  function select(el, opts, chosen) {
    el.replaceChildren(...opts.map(([v, name]) => new Option(name, v)));
    el.value = chosen;
  }
  function fill(index) {
    const panel = panels[index],
      side = sides[index],
      rates = effective(side);
    const p = find(row.key, side.product);
    const el = (k) => panel.querySelector('[data-cv="' + k + '"]');
    const source = panel.querySelector('.cv-source');
    panel.querySelector('h3').textContent = panelNames[index] + ' · ' + p.provider;
    source.hidden = !link(p, row.key);
    if (!source.hidden) {
      source.href = link(p, row.key);
      source.setAttribute('aria-label', p.name + ' model list (opens in new tab)');
      source.title = p.note;
    } else source.removeAttribute('href');
    select(
      el('product'),
      [auto, ...list(row.key)].map((p) => [p.id, p.name]),
      p.id,
    );
    select(el('model'), [['', 'Auto / unknown'], ...models(p, row.key).map((m) => [m, m])], side.model);
    el('model').disabled = p === auto;
    panel.querySelector('.cv-rate-unit').textContent = '(Wh/' + row.unit + ')';
    el('custom').placeholder = String(row.rate);
    el('custom').value = side.custom ?? '';
    for (const k of ['water', 'carbon', 'air']) el(k).value = rates[k];
    select(
      el('grid'),
      Object.keys(grids).map((g) => [g, g]),
      rates.grid,
    );
    panel.querySelectorAll('.cv-factor').forEach((l) => (l.hidden = rates.grid !== 'Custom'));
    panel
      .querySelector('.cv-apply')
      .setAttribute('aria-label', 'Use ' + p.name + ' in profile for ' + row.title);
  }
  function refresh() {
    const [a, b] = sides.map(effective);
    const baseline = sides.every((s) => s.custom === null);
    const same = Object.keys(labels).every((k) => a.totals[k] === b.totals[k]);
    q('#cvNote').textContent = baseline
      ? same
        ? 'Both estimates match. We use the same activity rate because comparable energy data for these models is unavailable.'
        : 'Both use the same energy estimate. Your grid or cooling choices account for the differences.'
      : 'The comparison uses your energy assumptions. Model names alone don’t establish which uses less electricity.';
    panels.forEach((panel, i) => {
      const side = sides[i],
        rates = i === 0 ? a : b;
      const status = panel.querySelector('.cv-basis span');
      const range =
        Number.isFinite(row.low) && Number.isFinite(row.high) && row.high > row.low
          ? ' · ' + number(row.low) + '–' + number(row.high) + ' Wh/' + row.unit
          : '';
      status.textContent = side.custom === null ? rateLabel() + range : 'Custom energy rate';
      for (const k of Object.keys(labels)) {
        const val = rates.totals[k];
        const peak = Math.max(a.totals[k], b.totals[k]);
        const block = panel.querySelector('.cv-' + k);
        block.querySelector('dd').textContent = measure(k, rates.totals).slice(0, 2).join(' ');
        block.style.setProperty('--cv-fill', (peak ? (100 * val) / peak : 0) + '%');
      }
    });
  }
  function build(index) {
    const panel = q('#cvTemplate').content.firstElementChild.cloneNode(true);
    const id = 'cvPanel' + index;
    panel.querySelector('h3').id = id;
    panel.setAttribute('aria-labelledby', id);
    for (const [key, label] of Object.entries(labels)) {
      const block = document.createElement('div');
      block.className = 'cv-' + key;
      const dt = document.createElement('dt');
      dt.textContent = label;
      block.append(dt, document.createElement('dd'));
      panel.querySelector('.cv-results').append(block);
    }
    panel.querySelectorAll('select').forEach(
      (input) =>
        (input.onchange = () => {
          const key = input.dataset.cv,
            side = sides[index],
            v = input.value;
          if (key === 'grid') {
            const old = effective(side);
            side.grid = v;
            side.carbon = v === 'Custom' ? old.carbon : null;
            side.air = v === 'Custom' ? old.air : null;
          } else {
            if (key === 'product') side.model = '';
            side[key] = v;
            side.custom = null;
          }
          fill(index);
          refresh();
        }),
    );
    panel.querySelectorAll('input').forEach((input) => {
      input.oninput = () => {
        const side = sides[index],
          key = input.dataset.cv;
        if (!input.validity.valid) {
          input.setAttribute('aria-invalid', 'true');
          return;
        }
        input.removeAttribute('aria-invalid');
        if (key === 'carbon' || key === 'air') side.grid = 'Custom';
        side[key] = bound(input.valueAsNumber, Number(input.max), null);
        refresh();
      };
      input.onblur = () => {
        input.removeAttribute('aria-invalid');
        if (!input.validity.valid || input.value === '') {
          const k = input.dataset.cv;
          input.value = k === 'custom' ? (sides[index].custom ?? '') : effective(sides[index])[k];
        }
      };
    });
    panel.querySelector('[data-cv-action=reset]').onclick = () => {
      const { product, model } = sides[index];
      sides[index] = clean({ product, model }, row.key);
      fill(index);
      refresh();
    };
    panel.querySelector('.cv-apply').onclick = () => {
      const s = sides[index];
      applyChoice(row.key, s.product, s.model, s.custom);
    };
    q('#cvPanels').append(panel);
    return panel;
  }
  function show(key) {
    row = rows.find((r) => r.key === key) || rows[0];
    selectedKey = row.key;
    const cached = byActivity.get(row.key);
    const source = JSON.stringify([row.unit, row.product, row.model, row.custom, row.rate]);
    if (!cached || (cached.source && cached.source !== source)) {
      sides = defaultsFor(row);
    } else sides = cached.sides;
    byActivity.set(row.key, { source, sides });
    q('#cvActivity').value = row.key;
    q('#cvQuantity').textContent =
      number(row.units) + ' ' + units(row.units, row.unit) + ' per ' + mode + ' on each side';
    panels.forEach((_, i) => fill(i));
    refresh();
  }
  function render(inputRows, period) {
    mode = period;
    rows = inputRows.filter((r) => Number.isFinite(r.units) && r.units > 0);
    q('.cv-body').hidden = !rows.length;
    q('.cv-empty').hidden = !!rows.length;
    if (!rows.length) {
      row = null;
      byActivity.clear();
      return;
    }
    if (!panels.length) {
      panels = [build(0), build(1)];
      q('#cvActivity').onchange = (e) => show(e.target.value);
    }
    if (pending) {
      if (rows.some((r) => r.key === pending.key)) {
        selectedKey = pending.key;
        byActivity.set(selectedKey, { sides: pending.sides });
      }
      pending = null;
    }
    select(
      q('#cvActivity'),
      rows.map((r) => [r.key, r.title]),
      selectedKey,
    );
    show(selectedKey);
  }
  function serialize() {
    if (pending) return { key: pending.key, sides: pending.sides.map((s) => ({ ...s })) };
    return row ? { key: row.key, sides: sides.map((s) => ({ ...s })) } : {};
  }
  function restore(obj) {
    pending = null;
    selectedKey = '';
    row = null;
    byActivity.clear();
    if (typeof obj?.key !== 'string' || !/^[a-zA-Z0-9_-]{1,50}$/.test(obj.key)) return;
    if (Array.isArray(obj.sides) && obj.sides.length === 2) {
      pending = { key: obj.key, sides: [0, 1].map((i) => clean(obj.sides[i], obj.key)) };
    }
  }
  function csv() {
    if (!row) return [['No activities selected']];
    return [
      ['Activity', row.title],
      ['Quantity', row.units],
      ['Unit', row.unit],
      ['Per', mode],
      ['Activity Wh/unit', row.rate],
      ['Low Wh/unit', row.low ?? ''],
      ['High Wh/unit', row.high ?? ''],
      [
        'Option',
        'Provider',
        'Product',
        'Model',
        'Energy source',
        'Wh/unit',
        'Grid',
        'g CO2e/kWh',
        'g NOx/kWh',
        'L/kWh',
        'Energy (kWh)',
        'Carbon (g CO2e)',
        'Water (L)',
        'Air pollution (g NOx)',
        'Model catalog',
      ],
      ...sides.map((s, i) => {
        const p = find(row.key, s.product),
          r = effective(s);
        return [
          panelNames[i],
          p.provider,
          p.name,
          s.model || 'Auto / unknown',
          s.custom === null ? rateLabel() : 'Custom',
          r.rate,
          r.grid,
          r.carbon,
          r.air,
          r.water,
          ...Object.keys(labels).map((k) => r.totals[k]),
          link(p, row.key) || '',
        ];
      }),
    ];
  }
  return { render, serialize, restore, csv };
})();
