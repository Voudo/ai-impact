// Per-unit electricity in Wh [central, low, high]. Adapted from Abderaouf Bahi,
// TokWatt v0.1.0 (Oct 2026), CC BY 4.0. See #activitySources for links and adaptations.
const benchmarks = {
  short: ['Short answer', 0.34, 0.16, 0.99],
  long: ['Longer answer', 2.33, 0.974, 3.19],
  reason: ['Reasoning answer', 4.742, 1.142, 34],
  task: ['Delegated coding task', 150, 60, 290],
  session: ['Coding agent session', 320.5, 41, 1200],
  image: ['Generated image', 1.223, 0.6339, 12.98],
  clip: ['Short video clip', 123.7, 4.283, 944.4],
};
const activities = {
  chat: {
    title: 'Conversations',
    color: '#178366',
    unit: 'conversation',
    count: 8,
    period: 'day',
    repeat: 4,
    hint: 'Count one thread as a conversation. Exclude replies that you count under another activity.',
    label: 'Conversation length',
    repeated: 'AI replies per conversation',
    options: [
      ['Quick', 'short', 1],
      ['Typical', 'short', 4],
      ['Extended', 'long', 8],
    ],
    level: 1,
    icon: 'M21 12a9 9 0 0 1-13 8L3 21l1-5a9 9 0 1 1 17-4ZM8 10h8m-8 4h5',
  },
  agent: {
    title: 'AI agents',
    color: '#9271cd',
    unit: 'task',
    count: 1,
    period: 'week',
    hint: 'Count a task you delegate from start to finish, including all tool calls. Use a full session for a run covering multiple tasks.',
    label: 'Type of run',
    options: [
      ['Delegated task', 'task'],
      ['Full coding session', 'session'],
    ],
    icon: 'M12 3v4M10 3h4M6 7h12q3 0 3 3v7q0 3-3 3H6q-3 0-3-3v-7q0-3 3-3M8 12v2m8-2v2M10 17h4M1 12v3m22-3v3',
  },
  image: {
    title: 'Image generation',
    color: '#e99b39',
    unit: 'image',
    count: 3,
    period: 'day',
    hint: 'Count every generated image, including variations and retries. The reference is roughly 1,024 × 1,024 pixels.',
    options: [['Standard image', 'image']],
    icon: 'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3ZM3 17l5-5 5 5 3-3 5 5M16 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
  },
  reason: {
    title: 'Reasoning',
    color: '#417ad2',
    unit: 'answer',
    count: 3,
    period: 'week',
    hint: 'Count individual answers using extended thinking. The estimate includes hidden reasoning tokens.',
    options: [['Reasoning answer', 'reason']],
    icon: 'M9 21h6M9 17c0-3-4-4-4-9a7 7 0 1 1 14 0c0 5-4 6-4 9ZM12 17v-6m-2-2 2 2 2-2',
  },
  research: {
    title: 'Deep research',
    color: '#d5687a',
    unit: 'report',
    count: 1,
    period: 'week',
    repeat: 10,
    proxy: true,
    hint: 'Estimate a research report as a series of reasoning calls. Adjust this example if you have a task log. Search infrastructure is excluded.',
    repeated: 'Assumed reasoning calls per report',
    options: [['Research report', 'reason']],
    icon: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6M7 8h6m-6 4h4',
  },
  code: {
    title: 'Coding assistance',
    color: '#0d9dac',
    unit: 'hour',
    count: 2,
    period: 'day',
    repeat: 6,
    proxy: true,
    hint: 'Count time spent asking for code suggestions or explanations. This proxy uses longer chat answers. Record autonomous work under AI agents.',
    repeated: 'Assumed AI replies per hour',
    options: [['Assisted coding', 'long']],
    icon: 'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
  },
  video: {
    title: 'Video generation',
    color: '#cc6334',
    unit: 'minute',
    count: 1,
    period: 'month',
    hint: 'Enter the total minutes generated, including unused clips. One minute is estimated as twelve five-second clips. Resolution and duration can change the result substantially.',
    options: [['Generated video', 'clip']],
    icon: 'M5 5h8q2 0 2 2v10q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM15 10l7-4v12l-7-4',
  },
};
function optionsFor(key) {
  return catalog.filter((p) => p.activities.includes(key));
}
function modelsFor(product, key) {
  return product?.modelsByActivity?.[key] || product?.models || [];
}
function makeItem(key) {
  const a = activities[key];
  return {
    key,
    count: a.count,
    period: a.period,
    level: a.level || 0,
    repeat: a.repeat || 1,
    product: 'auto',
    model: '',
    custom: null,
  };
}
function estimateItem(item, users, time) {
  const a = activities[item.key],
    opt = a.options[item.level];
  const unit = opt[1] === 'session' ? 'session' : a.unit;
  const [label, wh, l, h] = benchmarks[opt[1]];
  const scale = item.key === 'video' ? 12 : a.repeated ? item.repeat : 1;
  const units = (item.count * users * periods[time]) / periods[item.period];
  const rate = wh * scale,
    low = l * scale,
    high = h * scale;
  const energy = (units * (item.custom ?? rate)) / 1000;
  const source = item.custom !== null ? 'Custom' : a.proxy ? 'Proxy' : 'Estimated';
  return {
    ...item,
    title: a.title,
    unit,
    units,
    rate,
    low,
    high,
    energy,
    source,
    description: label,
    scale,
    lower: (units * (item.custom ?? low)) / 1000,
    upper: (units * (item.custom ?? high)) / 1000,
  };
}
