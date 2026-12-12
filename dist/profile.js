// Each entry is independently editable. The same profile feeds personal,
// group, comparison, shared-link and export views.
const inProfile = () => state.mode === 'activities';
const exampleItems = () => ['chat', 'agent', 'image'].map(makeItem);
let items = exampleItems(),
  editKey = null,
  breakdownKey = 'energy',
  sample = true;
function safeNumber(value, min, max, fallback) {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max
    ? value
    : fallback;
}
function restoreProfile(params) {
  items = exampleItems();
  sample = true;
  breakdownKey = keys.includes(params.get('breakdown')) ? params.get('breakdown') : 'energy';
  if (params.has('activities')) {
    try {
      const list = JSON.parse(params.get('activities'));
      if (!Array.isArray(list) || list.length > Object.keys(activities).length)
        throw Error('Invalid profile');
      const valid = new Map();
      for (const raw of list) {
        if (!raw || typeof raw.key !== 'string' || !Object.hasOwn(activities, raw.key)) continue;
        const k = raw.key,
          a = activities[k],
          row = makeItem(k);
        row.count = safeNumber(raw.count, 0, 1e9, row.count);
        if (typeof raw.period === 'string' && Object.hasOwn(periods, raw.period)) row.period = raw.period;
        row.level = Math.floor(safeNumber(raw.level, 0, a.options.length - 1, row.level));
        row.repeat = Math.floor(safeNumber(raw.repeat, 1, 1000, row.repeat));
        const product = optionsFor(k).find((p) => p.id === raw.product);
        if (product) row.product = product.id;
        if (modelsFor(product, k).includes(raw.model)) row.model = raw.model;
        row.custom = safeNumber(raw.custom, 0, 1e9, null);
        valid.set(k, row);
      }
      items = [...valid.values()];
      sample = params.get('sample') === '1' && JSON.stringify(items) === JSON.stringify(exampleItems());
    } catch {
      items = exampleItems();
    }
  }
  let choices = null;
  try {
    choices = JSON.parse(params.get('choices'));
  } catch {}
  compareView.restore(choices);
}
function profileParams() {
  return {
    activities: JSON.stringify(items),
    breakdown: breakdownKey,
    sample: Number(sample),
    choices: JSON.stringify(compareView.serialize()),
  };
}
function totalProfile() {
  const rows = items.map((r) => estimateItem(r, state.users, state.time));
  const sum = (k) => rows.reduce((acc, r) => acc + r[k], 0);
  return {
    rows,
    ...impacts(sum('energy'), state),
    low: impacts(sum('lower'), state),
    high: impacts(sum('upper'), state),
  };
}
function drawIcon(path) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + path + '"/></svg>';
}
function changeMode(mode) {
  state.mode = mode;
  sync();
  history.replaceState({ tokenleaf: shareHash() }, '', '#' + page);
}
function applyChoice(key, product, model, custom) {
  const row = items.find((r) => r.key === key);
  if (!row) return;
  Object.assign(row, { product, model, custom });
  sample = false;
  go(state.scope === 'Personal' ? 'footprint' : 'scale');
}
function itemSummary(row) {
  const p = catalog.find((p) => p.id === row.product);
  const kind = {
    chat: quantity(row.repeat, 'reply', 'replies') + ' per chat',
    research: quantity(row.repeat, 'call') + ' per report',
    code: quantity(row.repeat, 'reply', 'replies') + ' per hour',
    agent: row.level ? 'Full sessions' : 'Delegated tasks',
    video: 'Minutes generated',
    reason: 'Extended thinking',
    image: 'Images generated',
  }[row.key];
  return [kind, p?.name || 'Automatic', row.model, row.custom !== null ? 'Custom rate' : '']
    .filter(Boolean)
    .join(' · ');
}
function drawActivities() {
  $('profileTitle').textContent = state.scope === 'Personal' ? 'Your activities' : 'Activities per user';
  $('myActivities').replaceChildren();
  for (const row of items) {
    const a = activities[row.key];
    const b = document.createElement('button');
    b.dataset.edit = row.key;
    b.className = 'activity-row';
    b.style.setProperty('--color', a.color);
    b.innerHTML =
      '<span class="activity-icon">' +
      drawIcon(a.icon) +
      '</span><span class="activity-words"><strong>' +
      a.title +
      '</strong><small></small></span><span class="frequency"></span><span class="edit-icon">' +
      drawIcon('M14 6l4 4M4 20l5-1L21 7a2.83 2.83 0 0 0-4-4L5 15Z') +
      '</span>';
    const detail = itemSummary(row);
    b.querySelector('small').textContent = detail;
    b.querySelector('small').title = detail;
    b.querySelector('.frequency').textContent = format(row.count) + ' / ' + row.period;
    b.setAttribute(
      'aria-label',
      'Edit ' + a.title + ', ' + format(row.count) + ' per ' + row.period + ', ' + detail,
    );
    b.onclick = () => editActivity(row.key);
    $('myActivities').append(b);
  }
  if (!items.length) {
    const p = document.createElement('p');
    p.className = 'empty-profile';
    p.textContent =
      'Start with a conversation, an agent task or another activity. Add only the ones you use.';
    $('myActivities').append(p);
  }
  $('clearActivities').hidden = items.length === 0;
  $('clearActivities').textContent = 'Clear all';
  $('addActivity').hidden = items.length === Object.keys(activities).length;
  $('breakMetric').value = breakdownKey;
}
function drawChart() {
  const rows = results.rows.slice().sort((a, b) => b.energy - a.energy);
  const k = breakdownKey;
  const total = results[k];
  const [value, unit] = measure(k);
  $('wheelNumber').textContent = value;
  $('wheelUnit').textContent = unit;
  $('metricName').textContent = $('breakMetric').selectedOptions[0].text;
  let start = 0;
  const stops = [];
  $('segments').replaceChildren();
  for (const row of rows) {
    const color = activities[row.key].color;
    const share = total ? (100 * row.energy) / results.energy : 0;
    if (share > 0) stops.push(color + ' ' + start + '% ' + (start + share) + '%');
    start += share;
    const el = document.createElement('button');
    el.className = 'segment';
    el.style.setProperty('--color', color);
    el.innerHTML = '<span class="swatch"></span><span>' + row.title + '</span><strong></strong>';
    el.querySelector('strong').textContent =
      share > 0 && share < 1 ? '<1%' : share > 99 && share < 99.999999 ? '>99%' : Math.round(share) + '%';
    const amount = measure(k, impacts(row.energy, state)).slice(0, 2).join(' ');
    const subtitle = document.createElement('small');
    subtitle.textContent = amount;
    el.children[1].append(subtitle);
    el.title = 'Edit ' + row.title + ' · ' + amount;
    el.setAttribute('aria-label', el.title + ' · ' + el.querySelector('strong').textContent);
    el.onclick = () => editActivity(row.key);
    $('segments').append(el);
  }
  if (!rows.length) $('segments').textContent = 'Add an activity to see its share of the total.';
  $('wheel').style.background = stops.length ? 'conic-gradient(' + stops.join(',') + ')' : '#e8eee9';
  const range = [results.low, results.high].map((r) => measure(k, r).slice(0, 2).join(' '));
  $('rangeText').textContent =
    total && range[0] !== range[1] ? 'Estimated range · ' + range.join(' – ') : 'How we estimate impact';
}
function profileResults() {
  if (comparing()) compareView.render(results.rows, state.time);
  else {
    drawChart();
    renderSuggestions();
  }
  const group =
    state.scope !== 'Personal'
      ? (state.name.trim() || state.scope) + ' · ' + quantity(state.users, 'user') + ' · '
      : '';
  $('example').textContent =
    (state.users === scopes[state.scope] ? 'Example group size. ' : '') +
    'Each person follows the activity profile below.';
  $('summary').textContent =
    group +
    (sample ? 'Example profile' : 'Activity estimate') +
    ' · ' +
    state.grid +
    ' grid · ' +
    state.water +
    ' L/kWh';
  $('resultTitle').textContent = comparing()
    ? 'Compare one activity'
    : (state.name.trim() || (state.scope === 'Personal' ? 'Your' : state.scope)) +
      ' ' +
      { day: 'daily', month: 'monthly', year: 'yearly' }[state.time] +
      ' impact';
  $('reset').textContent = 'Reset example';
}
function renderSuggestions() {
  const leader = results.rows.slice().sort((a, b) => b.energy - a.energy)[0];
  $('action').hidden = !leader?.energy || page === 'learn';
  if ($('action').hidden) return;
  const tips = {
    chat: 'Ask for concise replies and reuse answers before opening another thread.',
    agent: 'Set a clear stopping point and check the plan before letting an agent run.',
    research: 'Narrow the research question and reuse useful reports.',
    reason: 'Reserve extended thinking for questions that need it.',
    code: 'Share the relevant code section and request a focused change.',
    image: 'Try a low-resolution draft before generating more variants.',
    video: 'Storyboard with still images before generating full clips.',
  };
  $('action').querySelector('h2').textContent = 'What could you save?';
  $('advice').textContent =
    leader.title +
    ' · ' +
    Math.round((100 * leader.energy) / results.energy) +
    '% of this footprint. ' +
    tips[leader.key];
  const options = [
    ['25', 'Cut this activity by 25%', 0.25],
    ['50', 'Cut this activity by 50%', 0.5],
    ['all', 'Cut all activities by 25%', 0.25],
  ];
  if (leader.key === 'agent' && leader.level && !leader.custom)
    options.push(['task', 'Use single tasks instead', 1 - benchmarks.task[1] / leader.rate]);
  if (leader.key === 'chat' && leader.repeat > 1 && leader.custom === null)
    options.push(['reply', 'One less reply per chat', 1 / leader.repeat]);
  const opt = options.find((o) => o[0] === scenario) || options[0];
  scenario = opt[0];
  const list = $('scenario');
  if (list.dataset.choices !== JSON.stringify(options)) {
    list.replaceChildren(...options.map(([v, title]) => new Option(title, v)));
    list.dataset.choices = JSON.stringify(options);
  }
  list.value = scenario;
  const saved = impacts((scenario === 'all' ? results.energy : leader.energy) * opt[2], state);
  const asText = (k) => measure(k, saved).slice(0, 2).join(' ');
  $('savings').textContent =
    'You could save ' +
    asText('energy') +
    ' per ' +
    state.time +
    ', enough for ' +
    equivalent('energy', saved) +
    '.';
  $('savedImpacts').hidden = false;
  $('savedImpacts').querySelector('p').textContent =
    'At the same grid and cooling rates, that could also avoid ' +
    asText('carbon') +
    ', ' +
    asText('water') +
    ' of water use and ' +
    asText('air') +
    ' per ' +
    state.time +
    '.';
}
function selectModels(key, value) {
  const p = optionsFor(key).find((product) => product.id === $('appName').value);
  $('appModel').replaceChildren(
    new Option('Automatic', ''),
    ...modelsFor(p, key).map((m) => new Option(m, m)),
  );
  $('appModel').value = modelsFor(p, key).includes(value) ? value : '';
  $('appModel').disabled = !p;
  $('productSource').hidden = !p;
  if (p) {
    $('productSource').textContent = p.provider + ' model list';
    $('productSource').href = p.sourcesByActivity?.[key] || p.source;
  }
}
function formData() {
  const a = activities[editKey];
  return {
    key: editKey,
    count: Number($('activityCount').value),
    period: $('frequency').value,
    level: Number($('level').value),
    repeat: a.repeated ? Number($('repeat').value) : 1,
    product: $('appName').value,
    model: $('appModel').value,
    custom: $('customRate').value === '' ? null : Number($('customRate').value),
  };
}
function describeRate() {
  const row = estimateItem(formData(), 1, 'day');
  const p = catalog.find((p) => p.id === row.product);
  $('countLabel').textContent = row.unit[0].toUpperCase() + row.unit.slice(1) + 's';
  $('customLabel').textContent = 'Watt-hours per ' + row.unit;
  $('rateLabel').textContent = row.source + ' · ' + round(row.custom ?? row.rate) + ' Wh per ' + row.unit;
  const rateText =
    row.custom !== null
      ? 'Your rate replaces the activity estimate. Changing the model or workload clears it.'
      : (row.scale > 1 ? row.scale + ' × ' : '') +
        row.description.toLowerCase() +
        ' · ' +
        round(row.low) +
        '–' +
        round(row.high) +
        ' Wh per ' +
        row.unit +
        '.';
  $('rateInfo').textContent =
    rateText +
    ' ' +
    (p
      ? (row.custom === null ? 'There’s no verified rate for this model here. ' : '') + p.note
      : 'Choose a product if you know it. Rates are based on the work involved.');
}
function editActivity(key) {
  editKey = key;
  const a = activities[key],
    existing = items.find((row) => row.key === key),
    row = existing || makeItem(key);
  $('editTitle').textContent = a.title;
  $('activityHint').textContent = a.hint;
  $('activityCount').value = row.count;
  $('frequency').value = row.period;
  $('activityLevel').hidden = a.options.length === 1;
  $('levelLabel').textContent = a.label || 'Workload';
  $('level').replaceChildren(
    ...a.options.map(
      ([label, b, n], i) =>
        new Option(label + (n ? ' · ' + (b === 'short' ? 'short' : 'longer') + ' replies' : ''), i),
    ),
  );
  $('level').value = row.level;
  $('repeatField').hidden = !a.repeated;
  $('repeat').disabled = !a.repeated;
  $('repeat').value = row.repeat;
  $('repeatLabel').textContent = a.repeated || '';
  $('appName').replaceChildren(
    new Option('Automatic', 'auto'),
    ...optionsFor(key).map((p) => new Option(p.name, p.id)),
  );
  $('appName').value = row.product;
  selectModels(key, row.model);
  $('customRate').value = row.custom ?? '';
  $('customDetails').open = row.custom !== null;
  $('removeActivity').hidden = !existing;
  $('saveActivity').textContent = existing ? 'Save changes' : 'Add activity';
  describeRate();
  openDialog('editActivity');
}
function initProfile() {
  $('addActivity').onclick = () => {
    $('choices').replaceChildren();
    for (const [key, a] of Object.entries(activities)) {
      if (items.some((row) => row.key === key)) continue;
      const b = document.createElement('button');
      b.dataset.add = key;
      b.style.setProperty('--color', a.color);
      b.innerHTML =
        '<span class="activity-icon">' + drawIcon(a.icon) + '</span>' + a.title + drawIcon(paths.plus);
      b.onclick = () => editActivity(key);
      $('choices').append(b);
    }
    openDialog('chooseActivity');
  };
  $('customRate').oninvalid = () => ($('customDetails').open = true);
  const clearRate = () => {
    $('customRate').value = '';
    describeRate();
  };
  $('appName').onchange = () => {
    selectModels(editKey, '');
    clearRate();
  };
  $('appModel').onchange = clearRate;
  $('level').onchange = () => {
    if (activities[editKey].repeated)
      $('repeat').value = activities[editKey].options[Number($('level').value)][2];
    clearRate();
  };
  $('repeat').oninput = clearRate;
  $('customRate').oninput = describeRate;
  $('removeActivity').onclick = () => {
    items = items.filter((r) => r.key !== editKey);
    sample = false;
    $('editActivity').close();
    sync();
  };
  $('activityForm').onsubmit = (e) => {
    e.preventDefault();
    const row = formData();
    const index = items.findIndex((r) => r.key === row.key);
    if (index >= 0) items[index] = row;
    else items.push(row);
    sample = false;
    $('editActivity').close();
    sync();
  };
  let previous = [];
  $('clearActivities').onclick = () => {
    if (items.length) {
      previous = items;
      items = [];
    } else {
      items = previous;
      previous = [];
    }
    sample = false;
    sync();
    if (!items.length) {
      $('clearActivities').hidden = false;
      $('clearActivities').textContent = 'Undo clear';
    }
  };
  $('useTokens').onclick = () => changeMode('tokens');
  $('returnActivities').onclick = () => changeMode('activities');
  $('historyToggle').onclick = () => changeMode(inProfile() ? 'prompts' : 'activities');
  $('breakMetric').onchange = () => {
    breakdownKey = $('breakMetric').value;
    drawChart();
  };
  $('rangeInfo').onclick = () => openDialog('activitySources');
  for (const [title, median, lo, hi] of Object.values(benchmarks)) {
    const p = document.createElement('p');
    p.textContent = title + ' · ' + median + ' Wh (' + lo + '–' + hi + ')';
    $('rateTable').append(p);
  }
}
function profileCSV() {
  const rows = [
    [
      'Activity',
      'Quantity per user',
      'Input period',
      'Unit',
      'Total units',
      'Product',
      'Model',
      'Rate source',
      'Wh per unit',
      'Electricity (kWh)',
      'Carbon (g CO2e)',
      'Water (L)',
      'Air pollution (g NOx)',
      'Energy share (%)',
      'Low (kWh)',
      'High (kWh)',
      'Unit detail',
      'Multiplier',
    ],
  ];
  for (const r of results.rows) {
    const product = catalog.find((p) => p.id === r.product);
    const values = impacts(r.energy, state);
    rows.push([
      r.title,
      r.count,
      r.period,
      r.unit,
      r.units,
      product?.name || 'Automatic',
      r.model || 'Automatic',
      r.source,
      r.custom ?? r.rate,
      ...keys.map((k) => values[k]),
      results.energy ? (r.energy / results.energy) * 100 : 0,
      r.lower,
      r.upper,
      r.description,
      r.scale,
    ]);
  }
  rows.push(
    [
      'Total',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      ...keys.map((k) => results[k]),
      results.energy ? 100 : 0,
      results.low.energy,
      results.high.energy,
    ],
    [],
    ['Scope', state.scope],
    ['Name', state.name],
    ['Users', state.users],
    ['Results per', state.time],
    ['Grid', state.grid],
    ['g CO2e/kWh', state.carbon],
    ['g NOx/kWh', state.air],
    ['Cooling L/kWh', state.water],
    [
      'Adapted from TokWatt v0.1.0 by Abderaouf Bahi, CC BY 4.0',
      'https://github.com/AraoufBh/tokwatt/blob/main/data/task_defaults.csv',
    ],
  );
  return rows;
}
