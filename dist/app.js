'use strict';
const paths = {
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  sprout: 'M12 21v-4Q12 7 3 8q0 8 9 8m0 0Q12 4 22 3q0 10-10 10',
  scale: 'M2 20h20M4 16v-4h4v4m2 0V8h4v8m2 0V4h4v12',
  calculator:
    'M6 2h12q2 0 2 2v16q0 2-2 2H6q-2 0-2-2V4q0-2 2-2ZM8 7h8M8 12h.1m3.9 0h.1m3.9 0h.1M8 17h.1m3.9 0h.1m3.9 0h.1',
  compare: 'M4 4v16h17M9 15v-5m5 5V4m5 11V8',
  book: 'M12 6C9 4 6 4 2 4v15c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2v15',
  share:
    'M9 11l6-4M9 13l6 4M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  person: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2',
  company:
    'M6 21V4q0-2 2-2h8q2 0 2 2v17M6 8H4q-2 0-2 2v9q0 2 2 2h16q2 0 2-2V10q0-2-2-2h-2M10 6h.6M13.4 6h.6M10 10h.6M13.4 10h.6M10 14h.6M13.4 14h.6M11 21v-3h2v3',
  cube: 'M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
  city: 'M2 21h20M4 21V11h6v10M10 11V5l8-3v19M18 10h3v11M14 8v1m0 3v1m0 3v1M7 14v.5m0 2.5v.5',
  map: 'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3ZM9 3v15M15 6v15',
  factory: 'M2 21V4h4l1 9 7-4v4l8-4v12ZM6 17h1m4 0h1m4 0h1',
  reset: 'M3 5v5h5M3.4 10a8.5 8.5 0 1 1 1.4 7',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v5m0-9v.4',
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18',
  layers: 'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  sliders:
    'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  chevron: 'M6 9l6 6 6-6',
  download: 'M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2q-8 10 0 20 8-10 0-20',
  copy: 'M11 8h8q2 0 2 2v9q0 2-2 2h-8q-2 0-2-2v-9q0-2 2-2M6 16H5q-2 0-2-2V5q0-2 2-2h8q2 0 2 2',
  energy: 'M14 2 3 14h8l-1 8 11-12h-8Z',
  carbon: 'M7 19a5 5 0 0 1-.6-10A7 7 0 0 1 20 11a4 4 0 0 1-2 8H7Z',
  water: 'M12 2C10 6 5 10 5 14a7 7 0 1 0 14 0c0-4-5-8-7-12ZM9 14q0 2 2 3',
  air: 'M2 8h9a3 3 0 1 0-3-3M3 12h16a3 3 0 1 0-3-3M5 16h8a3 3 0 1 1-3 3',
  close: 'M6 6l12 12M6 18 18 6',
};
const $ = (id) => document.getElementById(id);
const all = (selector) => [...document.querySelectorAll(selector)];
const format = (n) => n.toLocaleString('en-US', { maximumSignificantDigits: 15 });
const round = (n, digits = 3) =>
  n !== 0 && (n < 0.001 || n >= 1e7)
    ? n.toExponential(2)
    : n.toLocaleString('en-US', { maximumSignificantDigits: digits });
const scopes = {
  Personal: 1,
  Company: 250,
  Product: 10000,
  City: 50000,
  State: 1000000,
  Industry: 5000000,
};
const periods = { day: 1, week: 7, month: 365 / 12, year: 365 };
const grids = {
  'U.S. average': [349.67, 0.205],
  'California (CAMX)': [195.04, 0.151],
  'Texas (ERCT)': [334.13, 0.201],
  'New England (NEWE)': [246.38, 0.132],
  'Northwest (NWPP)': [288.15, 0.258],
  'Upstate New York (NYUP)': [110.12, 0.038],
  'Virginia / Carolinas (SRVC)': [270.49, 0.128],
  'Midwest (SRMW)': [566.35, 0.357],
  Custom: [],
};
const base = {
  grid: 'U.S. average',
  carbon: 349.67,
  air: 0.205,
  water: 1.08,
  ratio: 25,
  inputRate: 0.21,
  outputRate: 0.6,
};
const defaults = {
  scope: 'Personal',
  name: '',
  users: 1,
  mode: 'activities',
  product: 0,
  count: 20,
  tokens: 40000,
  period: 'day',
  time: 'month',
  model: 1,
  ...base,
};
const metrics = {
  energy: {
    title: 'Energy use',
    lead: 'Enough electricity for',
    units: ['mWh', 'Wh', 'kWh', 'MWh', 'GWh', 'TWh', 'PWh'],
    unit: 'kWh',
    description:
      'Electricity used to process your input and generate responses, including data center overhead.',
  },
  carbon: {
    title: 'Carbon emissions',
    lead: 'Same climate impact as',
    gramsPerMile: 334.793,
    units: ['µg', 'mg', 'g', 'kg', 't', 'kt', 'Mt', 'Gt'],
    unit: 'g',
    suffix: ' CO₂e',
    description:
      'Greenhouse gases emitted to produce the electricity, expressed as the equivalent mass of carbon dioxide.',
  },
  water: {
    title: 'Water use',
    lead: 'Enough water for',
    units: ['µL', 'mL', 'L', 'kL', 'ML', 'GL', 'TL'],
    unit: 'L',
    description:
      'Water consumed on site to cool the data center. This excludes water consumed at power plants.',
  },
  air: {
    title: 'Air pollution',
    lead: 'Same NOₓ emissions as',
    gramsPerMile: 0.135,
    units: ['µg', 'mg', 'g', 'kg', 't', 'kt', 'Mt', 'Gt'],
    unit: 'g',
    suffix: ' NOₓ',
    description:
      'Nitrogen oxides (NOₓ) from power generation contribute to smog. This estimate measures how much is released. Local exposure depends on where it’s released and the weather.',
  },
};
const keys = Object.keys(metrics);
const settings = Object.keys(base);
const groupValues = {};
let state, results;
// Energy proxies in Wh per prompt from Jegham et al., Table 4.
// Google's measured median is kept separate from the modeled queries.
const products = [
  {
    name: 'ChatGPT',
    icon: 'openai',
    models: [
      ['GPT-4o', 'Azure', 0.423, 1.215, 2.875],
      ['GPT-4.1', 'Azure', 0.871, 3.161, 4.833],
      ['GPT-4.1 mini', 'Azure', 0.45, 1.545, 2.122],
      ['o3', 'Azure', 1.177, 5.153, 12.222],
      ['GPT-4.1 nano', 'Azure', 0.207, 0.575, 0.827],
    ],
  },
  {
    name: 'Claude',
    icon: 'claude-color',
    models: [
      ['3.7 Sonnet', 'AWS', 0.95, 2.989, 5.671],
      ['3.5 Sonnet', 'AWS', 0.973, 3.638, 7.772],
      ['3.5 Haiku', 'AWS', 0.975, 4.464, 8.01],
    ],
  },
  {
    name: 'DeepSeek',
    icon: 'deepseek-color',
    models: [
      ['V3', 'Azure', 0.742, 2.165, 3.696],
      ['V3', 'DeepSeek', 2.777, 8.864, 13.162],
      ['R1', 'Azure', 2.353, 4.331, 7.41],
      ['R1', 'DeepSeek', 19.251, 24.596, 29.078],
    ],
  },
  {
    name: 'Meta AI',
    icon: 'meta-color',
    models: [
      ['Llama 3.3 70B', 'AWS', 0.237, 0.76, 1.447],
      ['Llama 3.1 8B', 'AWS', 0.052, 0.172, 0.443],
      ['Llama 3.1 70B', 'AWS', 1.271, 4.525, 19.183],
    ],
  },
  {
    name: 'Gemini',
    icon: 'gemini-color',
    reference: true,
    models: [['Apps median', 'Google', 0.24, 0.24, 0.24]],
  },
];
const sizes = [
  [100, 300],
  [1000, 1000],
  [10000, 1500],
];
const newComparison = () => ({ metric: 'energy', size: 1, models: products.map(() => 0) });
let comparison = newComparison(),
  estimates = [],
  selectedRow = 0;
function parseComparison(params) {
  comparison = newComparison();
  const metric = params.get('metric');
  if (keys.includes(metric)) comparison.metric = metric;
  if (['0', '1', '2'].includes(params.get('size'))) comparison.size = Number(params.get('size'));
  const indexes = (params.get('variants') || '').split(',');
  products.forEach((p, i) => {
    const idx = Number(indexes[i]);
    if (Number.isInteger(idx) && idx >= 0 && idx < p.models.length) comparison.models[i] = idx;
  });
}
function initComparison() {
  const labels = ['Energy', 'Carbon', 'Water', 'Pollution'];
  keys.forEach((k, i) => {
    const b = document.createElement('button');
    b.innerHTML = '<i data-icon="' + k + '"></i>' + labels[i];
    b.dataset.metric = k;
    b.onclick = () => {
      comparison.metric = k;
      render();
    };
    $('metrics').append(b);
  });
  products.forEach((p, i) => {
    const b = document.createElement('button');
    b.className = 'product-row' + (p.reference ? ' reference' : '');
    b.setAttribute('aria-haspopup', 'dialog');
    b.innerHTML =
      '<img width="29" height="29" src="icons/' +
      p.icon +
      '.svg" alt=""><span class="product-label"><strong>' +
      p.name +
      '</strong><small></small></span><span class="track"><span></span></span><span class="result-value"><strong></strong><small></small></span><i data-icon="chevron"></i>';
    b.onclick = () => showProduct(i);
    $('chart').append(b);
  });
  $('variant').onchange = () => {
    comparison.models[selectedRow] = Number($('variant').value);
    render();
    renderProduct();
  };
  $('done').onclick = () => $('productDetail').close();
}
function renderComparison() {
  const metric = comparison.metric;
  const prompts = results.prompts;
  $('prompts').textContent =
    quantity(prompts, 'prompt') +
    ' per ' +
    state.time +
    (state.scope === 'Personal' ? '' : ' across ' + quantity(state.users, 'user'));
  all('[data-metric]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.metric === metric));
  const peak = Math.max(...estimates.map((r) => r[metric]));
  const unitIndex = measure(metric, { [metric]: peak })[2];
  $('chart').dataset.show = metric;
  $('metricKey').textContent = {
    energy: 'Lighting time assumes one 10 W LED bulb.',
    carbon: 'Miles show how far a gas car would travel for the same climate impact.',
    air: 'Miles show how far a gas car would travel to emit the same amount of nitrogen oxides (NOₓ).',
    water: 'A glass holds 250 mL. An eight-minute shower uses about 76 L.',
  }[metric];
  all('.product-row').forEach((b, i) => {
    const row = estimates[i];
    b.querySelector('.product-label small').textContent =
      row.model + (products[i].reference ? '' : ' · ' + row.host);
    b.querySelector('.track span').style.width = (peak ? (row[metric] / peak) * 100 : 0) + '%';
    const [n, u] = measure(metric, row, unitIndex);
    b.querySelector('.result-value strong').textContent = equivalent(metric, row);
    b.querySelector('.result-value small').textContent = n + ' ' + u;
  });
}
function showProduct(i) {
  selectedRow = i;
  const p = products[i];
  $('productName').textContent = p.name;
  $('variants').hidden = p.reference === true;
  $('variant').replaceChildren();
  p.models.forEach(([name, host], idx) => $('variant').add(new Option(name + ' · ' + host, idx)));
  $('variant').value = comparison.models[i];
  renderProduct();
  openDialog('productDetail');
}
function renderProduct() {
  const p = products[selectedRow],
    r = estimates[selectedRow];
  $('productBasis').textContent = p.reference
    ? 'Google measured a median text prompt of 0.24 Wh. The original token mix is unknown.'
    : 'This 2025 model estimate is a proxy for ' +
      p.name +
      '. Selecting another model updates the chart immediately.';
  $('productTotals').replaceChildren();
  keys.forEach((k) => {
    const [n, u] = measure(k, r);
    const line = document.createElement('div');
    line.className = 'total-line';
    line.innerHTML =
      '<span>' +
      metrics[k].title +
      '</span><b>' +
      n +
      ' ' +
      u +
      '</b><small>' +
      (metrics[k].gramsPerMile
        ? metrics[k].lead + ' ' + drivingDistance(k, r) + ' in a gas car'
        : '≈ ' + equivalent(k, r)) +
      '</small>';
    $('productTotals').append(line);
  });
  $('productMath').textContent =
    readable(r.prompts) +
    ' prompts per ' +
    state.time +
    ' × ' +
    r.rate +
    ' Wh per prompt ≈ ' +
    measure('energy', r).slice(0, 2).join(' ') +
    '. Grid · ' +
    state.grid +
    '.';
}
function comparisonCSV() {
  return [
    [
      'Product',
      'Model',
      'Host',
      'Energy basis',
      'Prompts',
      'Wh per prompt',
      'Energy (kWh)',
      'Carbon (g CO2e)',
      'Water (L)',
      'Air pollution (g NOx)',
      'Electricity equivalent',
      'Carbon equivalent',
      'Water equivalent',
      'NOx equivalent',
    ],
    ...estimates.map((r, i) => [
      products[i].name,
      r.model,
      r.host,
      products[i].reference ? 'Google median, unmatched token mix' : 'Jegham et al. 2025, Table 4',
      r.prompts,
      r.rate,
      ...keys.map((k) => r[k]),
      ...keys.map((k) => equivalent(k, r)),
    ]),
    [],
    ['Scope', state.scope],
    ['Name', state.name],
    ['Active AI users', state.users],
    [isToken() ? 'Tokens per user' : 'Prompts per user', state[currentKey()]],
    ['Input period', state.period],
    ['Results per', state.time],
    ['Tokens in modeled queries', results.prompts * sizeTokens()],
    ['Input tokens per modeled query', sizes[comparison.size][0]],
    ['Output tokens per modeled query', sizes[comparison.size][1]],
    ['Grid', state.grid],
    ['g CO2e/kWh', state.carbon],
    ['g NOx/kWh', state.air],
    ['Cooling L/kWh', state.water],
    ['Scope of estimate', 'Text inference only. Product scenarios, not measured app totals.'],
    ['Sources', 'https://arxiv.org/abs/2505.09598', 'https://arxiv.org/abs/2508.15734'],
  ];
}

function readable(n) {
  if (n > 0 && n < 0.001) return '<0.001';
  if (n >= 1e15) return n.toExponential(2);
  return n.toLocaleString('en-US', {
    notation: n >= 10000 ? 'compact' : 'standard',
    maximumSignificantDigits: 3,
  });
}
function quantity(n, unit, plural = unit + 's') {
  return readable(n) + ' ' + (readable(n) === '1' ? unit : plural);
}
function duration(seconds) {
  if (seconds >= 3600) return quantity(seconds / 3600, 'hour');
  if (seconds >= 60) return quantity(seconds / 60, 'minute');
  return quantity(seconds, 'second');
}
function drivingDistance(k, r) {
  return quantity(r[k] / metrics[k].gramsPerMile, 'mile');
}
function equivalent(k, r) {
  if (k === 'energy') return duration(r.energy * 100 * 3600) + ' of LED light';
  if (k === 'water')
    return r.water >= 75.708
      ? quantity(r.water / 75.708, 'shower')
      : quantity(r.water * 4, 'glass', 'glasses') + ' of water';
  return drivingDistance(k, r) + ' driven';
}
function contextFor(k, r) {
  if (k === 'energy')
    return (
      'This could power a 10 W LED bulb for ' +
      duration(r.energy * 360000) +
      ' or supply about ' +
      quantity((r.energy * 1000) / 15, 'phone charge') +
      ' at 15 Wh each.'
    );
  if (k === 'carbon')
    return (
      'Driving a gas car for ' +
      drivingDistance(k, r) +
      ' has about the same climate impact. This comparison uses ' +
      metrics[k].gramsPerMile +
      ' g of CO₂ per mile. Burning ' +
      quantity(r.carbon / 8887, 'US gallon') +
      ' of gasoline also releases about this much CO₂.'
    );
  if (k === 'air')
    return (
      'A gas car releases about ' +
      metrics[k].gramsPerMile +
      ' g of NOₓ per mile. It would take ' +
      drivingDistance(k, r) +
      ' in that car or ' +
      quantity(r.air / 5.174, 'mile') +
      ' in a diesel bus to release this much NOₓ.'
    );
  return (
    'The same volume could fill ' +
    quantity(r.water * 4, 'glass', 'glasses') +
    ' of 250 mL each. That’s also ' +
    duration((r.water / 9.4635) * 60) +
    ' of flow from a standard showerhead. The local effect depends on the water source and season.'
  );
}
function impacts(energy, s) {
  return { energy, carbon: energy * s.carbon, water: energy * s.water, air: energy * s.air };
}
function measure(key, row = results, forced) {
  const { units, suffix = '' } = metrics[key];
  let n = row[key],
    i = 2;
  if (forced !== undefined) return [round(n * 1000 ** (2 - forced)), units[forced] + suffix, forced];
  while (n && n < 0.9995 && i > 0) {
    n *= 1000;
    i--;
  }
  while (n >= 999.5 && i < units.length - 1) {
    n /= 1000;
    i++;
  }
  return [round(n), units[i] + suffix, i];
}
const maxValue = (k) => ({ tokens: 1e15, count: 1e12, users: 1e10 })[k];
const pages = {
  footprint: ['What’s your AI footprint?', 'See what your everyday AI use adds up to.'],
  scale: ['What if everyone used AI like you?', 'See how one person’s habits add up across a group.'],
  compare: ['Compare AI products', 'Explore the same workload across five AI products.'],
  learn: ['Behind each prompt', 'How electricity, cooling and local conditions shape AI’s impact.'],
};
let page = 'footprint',
  lastGroup = 'Company',
  scenario = '25';
const isToken = () => state.mode === 'tokens';
const comparing = () => page === 'compare';
const tokenProfile = () => isToken() && !comparing();
const selected = () => products[state.product];
const sizeTokens = () => sizes[comparison.size][0] + sizes[comparison.size][1];
const sizeName = () => ['short', 'medium', 'long'][comparison.size];
const currentKey = () => (isToken() ? 'tokens' : 'count');
const viewPeriod = () => periods[state.time] / periods[state.period];
const factorKeys = () => (tokenProfile() ? settings : ['grid', 'air', 'carbon', 'water']);
// Keep the exact value in the entered unit. Only derive the other field on edits.
function syncAmount() {
  if (isToken()) {
    state.count = state.tokens
      ? Math.max(1, Math.min(maxValue('count'), Math.round(state.tokens / sizeTokens())))
      : 0;
  } else {
    state.tokens = Math.min(maxValue('tokens'), state.count * sizeTokens());
  }
}
function shareHash(forLink = false) {
  const data = {
    ...state,
    ...(!forLink || inProfile() ? profileParams() : {}),
    metric: comparison.metric,
    size: comparison.size,
    variants: comparison.models.join(','),
    scenario,
  };
  if (forLink && inProfile()) {
    for (const key of [
      'count',
      'tokens',
      'period',
      'product',
      'model',
      'ratio',
      'inputRate',
      'outputRate',
      'variants',
      'size',
      'metric',
    ])
      delete data[key];
    if (!comparing()) delete data.choices;
  }
  return '#' + page + '&' + new URLSearchParams(data);
}
function readState() {
  const params = new URLSearchParams((history.state?.tokenleaf || location.hash).slice(1));
  parseComparison(params);
  restoreProfile(params);
  const s = { ...defaults };
  // Shared links created before prompt entry was introduced used token counts.
  if (params.get('mode') === 'prompts' || (!params.has('mode') && params.has('count')))
    s.mode = 'prompts';
  if (params.get('mode') === 'tokens' || (!params.has('mode') && params.has('tokens'))) {
    s.mode = 'tokens';
    s.period = 'month';
  }
  if (Object.hasOwn(scopes, params.get('scope'))) s.scope = params.get('scope');
  page =
    Object.keys(pages).find((k) => params.has(k)) || (s.scope === 'Personal' ? 'footprint' : 'scale');
  if (page === 'footprint') s.scope = 'Personal';
  if (page === 'scale' && !params.has('scope')) s.scope = lastGroup;
  s.users = scopes[s.scope];
  if (s.scope !== 'Personal') {
    lastGroup = s.scope;
    s.name = (params.get('name') || '').slice(0, 48);
  }
  for (const field of ['time', 'period', 'grid']) {
    const value = params.get(field);
    if (
      Object.hasOwn(field === 'grid' ? grids : periods, value) &&
      (field !== 'time' || value !== 'week')
    )
      s[field] = value;
  }
  const limits = { tokens: 1e15, count: 1e12, users: 1e10, product: products.length - 1 };
  for (const k of [...Object.keys(limits), ...settings.slice(1)]) {
    if (!params.has(k)) continue;
    const num = Number(params.get(k));
    if (Number.isFinite(num) && num >= 0 && num <= (limits[k] ?? Number($(k).max)))
      s[k] = k in limits ? Math.floor(num) : num;
  }
  if (s.scope === 'Personal') s.users = 1;
  if (s.grid !== 'Custom') [s.carbon, s.air] = grids[s.grid];
  if ([0.5, 1, 4].includes(Number(params.get('model')))) s.model = Number(params.get('model'));
  state = s;
  if (!params.has('count') || !params.has('tokens')) syncAmount();
  scenario = params.get('scenario') || '25';
}
function switchGroup(scope) {
  groupValues[state.scope] = { users: state.users, name: state.name };
  Object.assign(state, { scope, users: scopes[scope], name: '' }, groupValues[scope]);
  if (scope !== 'Personal') lastGroup = scope;
}
function go(next) {
  if (next === page) return;
  history.replaceState({ tokenleaf: shareHash() }, '', location.href);
  page = next;
  if (page === 'footprint') switchGroup('Personal');
  if (page === 'scale' && state.scope === 'Personal') switchGroup(lastGroup);
  sync();
  history.pushState({ tokenleaf: shareHash() }, '', '#' + page);
  window.scrollTo(0, 0);
  $('pageTitle').focus({ preventScroll: true });
}
function estimateProduct(p, i, prompts) {
  const model = p.models[comparison.models[i]];
  const rate = model[2 + comparison.size];
  return { prompts, model: model[0], host: model[1], rate, ...impacts((prompts * rate) / 1000, state) };
}
function compute() {
  if (inProfile()) return totalProfile();
  const total = state[currentKey()] * state.users * viewPeriod();
  const prompts = isToken() ? total / sizeTokens() : total;
  estimates = products.map((p, i) => estimateProduct(p, i, prompts));
  if (isToken()) {
    const wh =
      (((100 - state.ratio) * state.inputRate + state.ratio * state.outputRate) / 100) * state.model;
    return { total, wh, prompts, ...impacts((total * wh) / 1e6, state) };
  }
  return estimates[state.product];
}
function headline(k, r) {
  if (metrics[k].gramsPerMile) return [drivingDistance(k, r), 'in a gas car'];
  const phrase = equivalent(k, r);
  const [n, unit, ...rest] = phrase.split(' ');
  if (k === 'water' && r.water >= 75.708) return [n + ' ' + unit, 'at 8 minutes each'];
  return [n + ' ' + unit, rest.join(' ')];
}
function render() {
  results = compute();
  const personal = state.scope === 'Personal',
    key = currentKey(),
    value = state[key];
  const name = state.name.trim();
  const group = name || state.scope;
  $('resultTitle').textContent = comparing()
    ? 'Impact by product'
    : personal
      ? 'Your estimated impact'
      : group + ' impact';
  $('times').textContent = isToken()
    ? value === 1
      ? 'token'
      : 'tokens'
    : comparing()
      ? value === 1
        ? 'prompt'
        : 'prompts'
      : value === 1
        ? 'time'
        : 'times';
  $('minus').disabled = value === 0;
  $('plus').disabled = value >= maxValue(key);
  $('amount').style.width = Math.max(3.1, Math.min(19, format(value).length + 0.7)) + 'ch';
  all('[data-time]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.time === state.time));
  $('slider').value = 100 * Math.log10(Math.max(state.users, 1));
  $('slider').setAttribute('aria-valuetext', format(state.users) + ' active users');
  $('example').textContent =
    (state.users === scopes[state.scope] ? 'Example group size. ' : '') +
    quantity(state.users, 'person', 'people') +
    ' × ' +
    quantity(value, isToken() ? 'token' : 'prompt') +
    ' per ' +
    state.period +
    '.';
  for (const k of keys) {
    const [number, unit] = measure(k);
    const [primary, secondary] = headline(k, results);
    $(k + 'Value').textContent = number + ' ' + unit;
    $(k + 'Equivalent').textContent = primary;
    $(k + 'Unit').textContent = secondary;
  }
  $('drivingNote').hidden = comparing() || page === 'learn' || !(results.carbon || results.air);
  for (const k of ['carbon', 'air']) {
    $(k + 'Distance').textContent = drivingDistance(k, results);
  }
  if (inProfile()) {
    profileResults();
    return;
  }
  if (comparing()) renderComparison();
  const prefix = personal ? '' : (name || state.scope) + ' · ' + quantity(state.users, 'user') + ' · ';
  let source;
  if (comparing()) {
    source =
      (isToken() ? quantity(results.total, 'token') + ' · ' : '') +
      sizeName() +
      ' prompts · ' +
      state.grid;
  } else if (isToken()) {
    source =
      quantity(results.total, 'token') +
      ' per ' +
      state.time +
      ' · ' +
      $('model').selectedOptions[0].text;
  } else {
    const kind = selected().reference ? '' : sizeName() + ' ';
    source =
      quantity(results.prompts, kind + 'prompt') +
      ' per ' +
      state.time +
      ' · ' +
      (selected().reference ? 'Gemini Apps median' : results.model + ' on ' + results.host);
  }
  $('summary').textContent = prefix + source;
  $('advLabel').textContent = factorKeys().some((k) => state[k] !== base[k])
    ? 'Custom settings'
    : 'Advanced settings';
  if (!comparing()) renderAction();
}
function sync() {
  document.body.dataset.page = page;
  const learning = page === 'learn',
    personal = state.scope === 'Personal';
  $('pageTitle').textContent = pages[page][0];
  $('subtitle').textContent = pages[page][1];
  document.title = 'Tokenleaf – ' + pages[page][0];
  all('[data-page]').forEach((a) => {
    if (a.dataset.page === page) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  for (const selector of ['.usage', '.results', '#download'])
    document.querySelector(selector).hidden = learning;
  $('learnSection').hidden = !learning;
  document.querySelector('.scaling').hidden = page !== 'scale';
  document.querySelector('.cards').hidden = comparing();
  document.querySelector('.comparison').hidden = !comparing();
  $('action').hidden = comparing() || learning;
  $('group').hidden = personal;
  $('name').value = state.name;
  $('name').placeholder = state.scope + ' name (optional)';
  $('users').value = format(state.users);
  all('[data-scope]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.scope === state.scope));
  $('period').value = state.period;
  $('amount').value = format(state[currentKey()]);
  $('amount').setAttribute(
    'aria-label',
    (isToken() ? 'Tokens' : 'Prompts') + (personal ? '' : ' per user'),
  );
  $('model').value = state.model;
  $('product').value = state.product;
  $('logo').src = 'icons/' + selected().icon + '.svg';
  $('productPhrase').hidden = isToken() || comparing();
  $('who').textContent = personal ? 'I use' : 'Each person uses';
  $('about').textContent =
    isToken() || comparing() ? (personal ? 'I send' : 'Each person sends') : 'about';
  $('toggle').querySelector('span').textContent = isToken() ? '2025 prompts' : 'Enter tokens instead';
  $('modeNote').hidden = !isToken();
  $('modeNote').textContent = comparing()
    ? 'Each modeled exchange uses ' + format(sizeTokens()) + ' tokens. Change this in Advanced settings.'
    : 'Token mode uses a general text model profile. Product estimates use separate prompt studies.';
  $('assumptionNote').onclick = () => openDialog(tokenProfile() ? 'methods' : 'basis');
  $('sharing').querySelector('h2').textContent = comparing()
    ? 'Share comparison'
    : learning
      ? 'Share Learn'
      : 'Share estimate';
  $('sharing').querySelector('p').textContent = learning
    ? 'Share the illustrated guide to AI and the environment.'
    : 'Anyone with this link can see the current inputs, including any name you entered, and adjust their own copy.';
  const activity = inProfile(),
    overview = activity && !learning && !comparing();
  document.body.classList.toggle('activity-mode', activity);
  $('profile').hidden = !overview;
  document.querySelector('.usage').hidden = learning || activity;
  $('newCompare').hidden = !activity || !comparing();
  document.querySelector('.comparison').hidden = activity || !comparing();
  $('historyToggle').hidden = !comparing() || !activity;
  $('historicLabel').hidden = !comparing() && isToken();
  $('reset').textContent = 'Reset';
  $('action').querySelector('h2').textContent = 'What if you used less?';
  (overview ? $('profileTime') : document.querySelector('.results .title')).append(
    document.querySelector('.interval'),
  );
  if (overview) {
    drawActivities();
    $('subtitle').textContent =
      page === 'scale'
        ? 'Scale one activity profile to a whole group.'
        : sample
          ? 'Edit this example to match how you use AI.'
          : 'See which AI activities make up your footprint.';
  }
  if (activity && comparing()) {
    $('pageTitle').textContent = 'Compare AI products';
    $('subtitle').textContent = 'Compare the same activity across models and data centers.';
  }
  if (!activity && comparing()) $('pageTitle').textContent = '2025 benchmarks';
  document.title = 'Tokenleaf – ' + $('pageTitle').textContent;
  if (activity) $('assumptionNote').onclick = () => openDialog('activitySources');
  render();
}
function renderAction() {
  if (inProfile()) return renderSuggestions();
  const options = [
    [
      '25',
      '25% fewer ' + (isToken() ? 'tokens' : 'prompts'),
      0.75,
      'Reuse a helpful answer instead of generating it again.',
    ],
    [
      '50',
      '50% fewer ' + (isToken() ? 'tokens' : 'prompts'),
      0.5,
      'Save reusable answers to common questions.',
    ],
  ];
  if (isToken()) {
    if (state.ratio > 0 && results.wh > 0)
      options.push([
        'short',
        'Halve output length',
        1 - (state.outputRate * state.ratio * state.model) / 200 / results.wh,
        'Keep the same input and ask for a shorter response.',
      ]);
    if (state.model > 0.5)
      options.push([
        'light',
        'Efficient model',
        0.5 / state.model,
        'For simple requests, try a lower-compute text model.',
      ]);
  } else if (!selected().reference) {
    const models = selected().models;
    const current = models[comparison.models[state.product]];
    if (comparison.size > 0 && current[2] < results.rate)
      options.push([
        'short',
        'Shorter prompts and replies',
        current[2] / results.rate,
        'Try 100 input and 300 output tokens per exchange. Ask for a brief answer and include only relevant context.',
      ]);
    const best = models.reduce((a, b) => (a[2 + comparison.size] < b[2 + comparison.size] ? a : b));
    if (best[2 + comparison.size] < results.rate)
      options.push([
        'light',
        'Switch to ' + best[0],
        best[2 + comparison.size] / results.rate,
        'For simpler tasks, compare the same usage with ' + best[0] + ' on ' + best[1] + '.',
      ]);
  }
  const option = options.find((o) => o[0] === scenario) || options[0];
  scenario = option[0];
  const list = $('scenario');
  if (list.dataset.options !== JSON.stringify(options.map((o) => o[1]))) {
    list.replaceChildren(...options.map((o) => new Option(o[1], o[0])));
    list.dataset.options = JSON.stringify(options.map((o) => o[1]));
  }
  list.value = scenario;
  $('advice').textContent = option[3];
  const saved = impacts(Math.max(0, results.energy * (1 - option[2])), state);
  $('savings').textContent =
    results.energy === 0
      ? 'There’s no energy use to reduce in this estimate.'
      : 'You could save ' +
        measure('energy', saved).slice(0, 2).join(' ') +
        ' per ' +
        state.time +
        ', enough for ' +
        equivalent('energy', saved) +
        '.';
  $('savedImpacts').hidden = !saved.energy;
  $('savedImpacts').querySelector('p').textContent =
    'At the same grid and cooling rates, that could also avoid ' +
    measure('carbon', saved).slice(0, 2).join(' ') +
    ', ' +
    measure('water', saved).slice(0, 2).join(' ') +
    ' of water use and ' +
    measure('air', saved).slice(0, 2).join(' ') +
    ' per ' +
    state.time +
    '.';
}
function showDetails(k) {
  const m = metrics[k],
    [n, u] = measure(k);
  $('detailTitle').textContent = m.title;
  const power = inProfile()
    ? results.rows.length
      ? results.rows.map((r) => round(r.energy * 1000) + ' Wh (' + r.title + ')').join(' + ')
      : '0 Wh'
    : isToken()
      ? round(results.total, 8) + ' tokens ÷ 1,000 × ' + round(results.wh, 6) + ' Wh'
      : round(results.prompts, 6) + ' prompts × ' + results.rate + ' Wh per prompt';
  const formula =
    k === 'energy'
      ? power
      : round(results.energy, 6) +
        ' kWh × ' +
        round(state[k], 6) +
        ' ' +
        m.unit +
        (m.suffix || '') +
        '/kWh';
  $('explanation').replaceChildren();
  [m.description, formula + ' ≈ ' + n + ' ' + u, contextFor(k, results)].forEach((text, i) => {
    const p = document.createElement('p');
    p.textContent = text;
    if (i === 1) p.className = 'formula';
    $('explanation').append(p);
  });
  $('waterStats').hidden = k !== 'water';
  $('mileageContext').hidden = !m.gramsPerMile;
  const water = results.water;
  $('volumeAlternatives').textContent =
    'This volume could cover ' +
    (water < 1 ? readable(water * 1000) + ' cm²' : readable(water / 10) + ' m²') +
    ' of garden soil with 1 cm of water.';
  openDialog('details');
}
function updateMix() {
  const [input, output] = sizes[Number($('size').value)];
  $('mix').textContent =
    format(input) +
    ' input + ' +
    format(output) +
    ' output tokens per exchange.' +
    (comparing() ? ' Gemini uses a fixed rate.' : '');
}
function showSettings(data) {
  const reset = data === base;
  const reference = !comparing() && !isToken() && selected().reference;
  $('sizeField').hidden = inProfile() || tokenProfile() || reference;
  $('referenceMessage').hidden = inProfile() || !reference;
  $('promptModelField').hidden = inProfile() || comparing() || reference || isToken();
  $('tokenModelField').hidden = !tokenProfile();
  all('.calc-only').forEach((el) => (el.hidden = !tokenProfile()));
  $('size').value = reset ? 1 : comparison.size;
  updateMix();
  $('promptModel').replaceChildren(
    ...selected().models.map(([label, host], i) => new Option(label + ' · ' + host, i)),
  );
  $('promptModel').value = reset ? 0 : comparison.models[state.product];
  $('model').value = reset ? 1 : state.model;
  $('multiplier').textContent =
    'The selected model multiplies both base rates by ' + $('model').value + '×.';
  for (const k of settings) $(k).value = data[k];
  $('settings')
    .querySelectorAll('.calc-only input')
    .forEach((input) => (input.disabled = !tokenProfile()));
  if (!reset) $('settings').querySelector('details').open = false;
}
function saveSettings(e) {
  e.preventDefault();
  for (const k of factorKeys()) state[k] = k === 'grid' ? $(k).value : Number($(k).value);
  if (tokenProfile()) state.model = Number($('model').value);
  if (!$('sizeField').hidden && comparison.size !== Number($('size').value)) {
    comparison.size = Number($('size').value);
    syncAmount();
  }
  if (!$('promptModelField').hidden) comparison.models[state.product] = Number($('promptModel').value);
  $('settings').close();
  sync();
}
function openDialog(id) {
  document.querySelector('dialog[open]')?.close();
  if (id === 'settings') showSettings(state);
  if (id === 'sharing') {
    $('link').value =
      location.origin + location.pathname + (page === 'learn' ? '#learn' : shareHash(true));
    $('copyStatus').textContent = '';
  }
  $(id).setAttribute('aria-label', $(id).querySelector('h2').textContent);
  $(id).showModal();
  $(id).scrollTop = 0;
}
function exportCSV() {
  const rows = inProfile()
    ? comparing()
      ? compareView.csv()
      : profileCSV()
    : comparing()
      ? comparisonCSV()
      : [
          ['Tokenleaf estimate', 'Value'],
          ['Scope', state.scope],
          ['Name', state.name],
          ['Active AI users', state.users],
          [isToken() ? 'Tokens per user' : 'Prompts per user', state[currentKey()]],
          ['Input period', state.period],
          ...(isToken()
            ? [
                ['Model', $('model').selectedOptions[0].text],
                ['Model multiplier', state.model],
                ['Input Wh per 1k tokens', state.inputRate],
                ['Output Wh per 1k tokens', state.outputRate],
                ['Output share (%)', state.ratio],
                ['Total tokens', results.total],
              ]
            : [
                ['Product', selected().name],
                ['Model', results.model],
                ['Host', results.host],
                ['Prompt size', selected().reference ? 'Unspecified' : sizeName()],
                ['Wh per prompt', results.rate],
                ['Prompts', results.prompts],
              ]),
          ['Grid', state.grid],
          ['g CO2e/kWh', state.carbon],
          ['g NOx/kWh', state.air],
          ['Cooling L/kWh', state.water],
          ['Results per', state.time],
          ['Electricity (kWh)', results.energy],
          ['Carbon (g CO2e)', results.carbon],
          ['Water (L)', results.water],
          ['Air pollution (g NOx)', results.air],
          ...keys.map((k) => [metrics[k].title + ' equivalent', equivalent(k, results)]),
          ['Scope of estimate', 'Text inference only. Illustrative assumptions.'],
        ];
  const csv = rows
    .map((row) =>
      row
        .map((v) => {
          const s = String(v).replace(/"/g, '""');
          return '"' + (/^\s*[=+@-]/.test(s) ? "'" : '') + s + '"';
        })
        .join(','),
    )
    .join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download =
    'tokenleaf-' +
    (comparing() ? 'comparison-' : '') +
    state.scope.toLowerCase() +
    '-' +
    state.time +
    '.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
function init() {
  Object.keys(grids).forEach((v) => $('grid').add(new Option(v, v)));
  for (const k of keys) {
    const b = document.createElement('button');
    b.className = 'card ' + k;
    b.innerHTML =
      '<span class="metric"><i data-icon="' +
      k +
      '"></i>' +
      metrics[k].title +
      '<i data-icon="info"></i></span><span class="comparison-lead">' +
      metrics[k].lead +
      '</span><span class="everyday" id="' +
      k +
      'Equivalent"></span><span class="unit" id="' +
      k +
      'Unit"></span><span class="measure" id="' +
      k +
      'Value"></span>';
    b.setAttribute('aria-haspopup', 'dialog');
    b.onclick = () => showDetails(k);
    document.querySelector('.cards').append(b);
  }
  initProfile();
  initComparison();
  all('dialog').forEach((d) => {
    d.insertAdjacentHTML(
      'afterbegin',
      '<button class="close" aria-label="Close"><i data-icon="close"></i></button>',
    );
    d.querySelector('.close').onclick = () => d.close();
    d.addEventListener('click', (e) => {
      const r = d.getBoundingClientRect();
      if (
        e.target === d &&
        (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      )
        d.close();
    });
  });
  all('[data-icon]').forEach(
    (i) =>
      (i.innerHTML =
        '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + paths[i.dataset.icon] + '"/></svg>'),
  );
  all('[data-open]').forEach((b) => (b.onclick = () => openDialog(b.dataset.open)));
  all('input[required]').forEach((input) =>
    input.addEventListener('invalid', () => {
      $('assumptions').querySelector('details').open = true;
    }),
  );
  all('[data-page]').forEach(
    (a) =>
      (a.onclick = (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        go(a.dataset.page);
      }),
  );
  all('[data-scope]').forEach(
    (b) =>
      (b.onclick = () => {
        switchGroup(b.dataset.scope);
        sync();
      }),
  );
  all('[data-time]').forEach(
    (b) =>
      (b.onclick = () => {
        state.time = b.dataset.time;
        render();
      }),
  );
  $('reset').onclick = () => {
    const scope = state.scope;
    for (const k of Object.keys(groupValues)) delete groupValues[k];
    const mode = state.mode;
    state = { ...defaults, scope, users: scopes[scope], mode };
    if (inProfile()) restoreProfile(new URLSearchParams());
    comparison = newComparison();
    scenario = '25';
    history.replaceState(null, '', '#' + page);
    sync();
  };
  $('slider').oninput = (e) => {
    state.users = Number((10 ** (Number(e.target.value) / 100)).toPrecision(3));
    state.users = Math.round(state.users);
    $('users').value = format(state.users);
    render();
  };
  for (const id of ['amount', 'users']) {
    const input = $(id);
    const field = () => (id === 'users' ? 'users' : currentKey());
    input.onfocus = () => input.select();
    input.oninput = () => {
      const raw = input.value.replaceAll(',', '').trim(),
        k = field();
      if (!/^\d*$/.test(raw)) {
        input.value = format(state[k]);
        return;
      }
      const max = maxValue(k);
      state[k] = Math.min(max, Number(raw));
      if (id === 'amount') syncAmount();
      if (Number(raw) > max) input.value = format(max);
      render();
    };
    input.onblur = () => (input.value = format(state[field()]));
    input.onkeydown = (e) => {
      if (e.key === 'Enter') input.blur();
    };
  }
  $('period').onchange = () => {
    state.period = $('period').value;
    render();
  };
  $('name').oninput = () => {
    state.name = $('name').value;
    render();
  };
  $('scenario').onchange = () => {
    scenario = $('scenario').value;
    renderAction();
  };
  products.forEach((p, i) => $('product').add(new Option(p.name, i)));
  $('product').onchange = () => {
    state.product = Number($('product').value);
    sync();
  };
  $('toggle').onclick = () => {
    state.mode = isToken() ? 'prompts' : 'tokens';
    sync();
  };
  function changeCount(direction) {
    const key = currentKey();
    const step = isToken() ? 1000 : 1;
    state[key] = Math.max(0, Math.min(maxValue(key), state[key] + direction * step));
    syncAmount();
    $('amount').value = format(state[key]);
    render();
  }
  $('minus').onclick = () => changeCount(-1);
  $('plus').onclick = () => changeCount(1);
  $('size').onchange = updateMix;
  $('model').onchange = () =>
    ($('multiplier').textContent =
      'The selected model multiplies both base rates by ' + $('model').value + '×.');
  $('grid').onchange = () => {
    if ($('grid').value !== 'Custom') [$('carbon').value, $('air').value] = grids[$('grid').value];
  };
  $('air').oninput = $('carbon').oninput = () => ($('grid').value = 'Custom');
  $('defaults').onclick = () => showSettings(base);
  $('assumptions').onsubmit = saveSettings;
  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('link').value);
      $('copyStatus').textContent = 'Link copied';
    } catch {
      $('link').select();
      $('copyStatus').textContent = 'Select Copy to copy the link.';
    }
  };
  $('download').onclick = exportCSV;
  window.onhashchange = () => {
    readState();
    sync();
  };
  readState();
  sync();
}
init();
