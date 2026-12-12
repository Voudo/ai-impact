'use strict';
const paths = {
  calculator:'M6 2h12q2 0 2 2v16q0 2-2 2H6q-2 0-2-2V4q0-2 2-2ZM8 7h8M8 12h.1m3.9 0h.1m3.9 0h.1M8 17h.1m3.9 0h.1m3.9 0h.1',
  compare:'M4 4v16h17M9 15v-5m5 5V4m5 11V8',
  book:'M12 6C9 4 6 4 2 4v15c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2v15',
  share:'M9 11l6-4M9 13l6 4M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2',
  company:'M6 21V4q0-2 2-2h8q2 0 2 2v17M6 8H4q-2 0-2 2v9q0 2 2 2h16q2 0 2-2V10q0-2-2-2h-2M10 6h.6M13.4 6h.6M10 10h.6M13.4 10h.6M10 14h.6M13.4 14h.6M11 21v-3h2v3',
  cube:'M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
  city:'M2 21h20M4 21V11h6v10M10 11V5l8-3v19M18 10h3v11M14 8v1m0 3v1m0 3v1M7 14v.5m0 2.5v.5',
  map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3ZM9 3v15M15 6v15',
  factory:'M2 21V4h4l1 9 7-4v4l8-4v12ZM6 17h1m4 0h1m4 0h1',
  reset:'M3 5v5h5M3.4 10a8.5 8.5 0 1 1 1.4 7',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v5m0-9v.4',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18',
  layers:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  sliders:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  chevron:'M6 9l6 6 6-6',
  download:'M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2q-8 10 0 20 8-10 0-20',
  copy:'M11 8h8q2 0 2 2v9q0 2-2 2h-8q-2 0-2-2v-9q0-2 2-2M6 16H5q-2 0-2-2V5q0-2 2-2h8q2 0 2 2',
  energy:'M14 2 3 14h8l-1 8 11-12h-8Z',
  carbon:'M7 19a5 5 0 0 1-.6-10A7 7 0 0 1 20 11a4 4 0 0 1-2 8H7Z',
  water:'M12 2C10 6 5 10 5 14a7 7 0 1 0 14 0c0-4-5-8-7-12ZM9 14q0 2 2 3',
  air:'M2 8h9a3 3 0 1 0-3-3M3 12h16a3 3 0 1 0-3-3M5 16h8a3 3 0 1 1-3 3',
  close:'M6 6l12 12M6 18 18 6'
};
const $ = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const format = n => n.toLocaleString('en-US',{maximumSignificantDigits:15});
const round = (n, digits=3) => n!==0 && (n<0.001 || n>=1e7) ? n.toExponential(2) : n.toLocaleString('en-US',{maximumSignificantDigits:digits});
const scopes = {Personal:1,Company:250,Product:10000,City:50000,State:1000000,Industry:5000000};
const periods = {day:1,month:365/12,year:365};
const grids = {
  'U.S. average':[349.67,0.205],
  'California (CAMX)':[195.04,0.151],
  'Texas (ERCT)':[334.13,0.201],
  'New England (NEWE)':[246.38,0.132],
  'Northwest (NWPP)':[288.15,0.258],
  'Upstate New York (NYUP)':[110.12,0.038],
  'Virginia / Carolinas (SRVC)':[270.49,0.128],
  'Midwest (SRMW)':[566.35,0.357],
  'Custom':[]
};
const base = {grid:'U.S. average', carbon:349.67,air:0.205,water:1.08,ratio:25,inputRate:0.21,outputRate:0.6};
const defaults = {scope:'Personal',name:'',users:1,tokens:1000000,period:'month',time:'month',model:1,...base};
const metrics = {
  energy:{title:'Energy use',units:['mWh','Wh','kWh','MWh','GWh','TWh','PWh'],unit:'kWh',description:'Electricity used to process your input and generate responses, including data center overhead.'},
  carbon:{title:'Carbon emissions',units:['µg','mg','g','kg','t','kt','Mt','Gt'],unit:'g',suffix:' CO₂e',description:'Greenhouse gases emitted to produce the electricity, expressed as the equivalent mass of carbon dioxide.'},
  water:{title:'Water use',units:['µL','mL','L','kL','ML','GL','TL'],unit:'L',description:'Water consumed on site to cool the data center. This excludes water consumed at power plants.'},
  air:{title:'Air pollution',units:['µg','mg','g','kg','t','kt','Mt','Gt'],unit:'g',suffix:' NOₓ',description:'Nitrogen oxides from power generation contribute to smog. This is the estimated mass emitted, not a measure of exposure.'}
};
const keys = Object.keys(metrics);
const settings = Object.keys(base);
const groupValues = {};
let state, results;
// Energy proxies in Wh per prompt from Jegham et al., Table 4.
// Google's measured median is kept separate from the modeled queries.
const products = [
  {name:'ChatGPT',icon:'openai',models:[
    ['GPT-4o','Azure',0.423,1.215,2.875],
    ['GPT-4.1','Azure',0.871,3.161,4.833],
    ['GPT-4.1 mini','Azure',0.450,1.545,2.122],
    ['o3','Azure',1.177,5.153,12.222]
  ]},
  {name:'Claude',icon:'claude-color',models:[
    ['3.7 Sonnet','AWS',0.950,2.989,5.671],
    ['3.5 Sonnet','AWS',0.973,3.638,7.772],
    ['3.5 Haiku','AWS',0.975,4.464,8.010]
  ]},
  {name:'DeepSeek',icon:'deepseek-color',models:[
    ['V3','Azure',0.742,2.165,3.696],
    ['V3','DeepSeek',2.777,8.864,13.162],
    ['R1','Azure',2.353,4.331,7.410],
    ['R1','DeepSeek',19.251,24.596,29.078]
  ]},
  {name:'Meta AI',icon:'meta-color',models:[
    ['Llama 3.3 70B','AWS',0.237,0.760,1.447],
    ['Llama 3.1 8B','AWS',0.052,0.172,0.443],
    ['Llama 3.1 70B','AWS',1.271,4.525,19.183]
  ]},
  {name:'Gemini',icon:'gemini-color',reference:true,models:[['Apps median','Google',0.24,0.24,0.24]]}
];
const sizes=[[100,300],[1000,1000],[10000,1500]];
const newComparison=()=>({active:false,metric:'energy',size:1,models:products.map(()=>0),focus:0});
let comparison=newComparison(), estimates=[], selectedRow=0;
function parseComparison(params){
  comparison=newComparison();
  comparison.active=params.has('compare');
  const metric=params.get('metric');
  if(keys.includes(metric))comparison.metric=metric;
  if(['0','1','2'].includes(params.get('size')))comparison.size=Number(params.get('size'));
  const indexes=(params.get('variants')||'').split(',');
  products.forEach((p,i)=>{
    const idx=Number(indexes[i]);
    if(Number.isInteger(idx)&&idx>=0&&idx<p.models.length)comparison.models[i]=idx;
    if(String(i)===params.get('focus'))comparison.focus=i;
  });
}
function shareHash(){
  const c=comparison;
  const extra=c.active?{metric:c.metric,size:c.size,variants:c.models.join(','),focus:c.focus}:{};
  const shared={...state,...extra};
  return '#'+(c.active?'compare&':'')+new URLSearchParams(shared);
}
function initComparison(){
  const labels=['Energy','Carbon','Water','Pollution'];
  keys.forEach((k,i)=>{
    const b=document.createElement('button');
    b.innerHTML='<i data-icon="'+k+'"></i>'+labels[i];
    b.dataset.metric=k;
    b.onclick=()=>{comparison.metric=k;render()};
    $('metrics').append(b);
  });
  products.forEach((p,i)=>{
    const b=document.createElement('button');
    b.className='product-row'+(p.reference?' reference':'');
    b.setAttribute('aria-haspopup','dialog');
    b.innerHTML='<img width="29" height="29" src="icons/'+p.icon+'.svg" alt=""><span class="product-label"><strong>'+p.name+'</strong><small></small></span><span class="track"><span></span></span><span class="result-value"><strong></strong><small></small></span><i data-icon="chevron"></i>';
    b.onclick=()=>showProduct(i);
    $('chart').append(b);
    $('focusProduct').add(new Option(p.name,i));
  });
  $('focusProduct').onchange=()=>{comparison.focus=Number($('focusProduct').value);renderWater()};
  $('size').onchange=()=>{comparison.size=Number($('size').value);render()};
  $('variant').onchange=()=>{
    comparison.models[selectedRow]=Number($('variant').value);
    render();renderProduct();
  };
  $('done').onclick=()=>$('productDetail').close();
  for(const name of ['calcTab','compareTab']){
    $(name).onclick=e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      const active=name==='compareTab';
      if(comparison.active===active)return;
      history.replaceState(null,'',shareHash());
      comparison.active=active;
      history.pushState(null,'',shareHash());
      sync();
    };
  }
}
function syncView(){
  const active=comparison.active;
  document.body.classList.toggle('comparing',active);
  $(active?'calcTab':'compareTab').removeAttribute('aria-current');
  $(active?'compareTab':'calcTab').setAttribute('aria-current','page');
  $('pageTitle').textContent=active?'AI Product Comparison':'AI Footprint Calculator';
  document.title='Tokenleaf – '+$('pageTitle').textContent;
  $('subtitle').textContent=active?'Explore how your AI footprint could vary by product.':'Estimate the environmental impact of your AI token usage.';
  $('resultTitle').textContent=active?'Impact by product':'Estimated impact';
  $('sharing').querySelector('h2').textContent=active?'Share comparison':'Share estimate';
  $('download').setAttribute('aria-label',active?'Export product comparison as CSV':'Export estimate as CSV');
  $('size').value=comparison.size;
  $('focusProduct').value=comparison.focus;
}
function renderComparison(){
  const {size,metric,models}=comparison;
  const [input,output]=sizes[size];
  const prompts=results.total/(input+output);
  $('mix').textContent=format(input)+' input + '+format(output)+' output tokens';
  $('prompts').textContent=readable(prompts)+(prompts===1?' prompt':' prompts')+' per '+state.time;
  estimates=products.map((p,i)=>{
    const model=p.models[models[i]];
    const rate=model[2+size];
    const energy=prompts*rate/1000;
    return {prompts,model:model[0],host:model[1],rate, ...impacts(energy,state)};
  });
  all('[data-metric]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.metric===metric));
  const peak=Math.max(...estimates.map(r=>r[metric]));
  const unitIndex=measure(metric,{[metric]:peak})[2];
  $('chart').dataset.show=metric;
  $('metricKey').textContent={
    energy:'Lighting time assumes one 10 W LED bulb.',
    carbon:'Driving distance compares CO₂ from a gasoline car with grid CO₂e.',
    air:'Driving distance matches NOₓ from a gasoline car. Local exposure varies.',
    water:'A glass holds 250 mL. An eight-minute shower uses about 76 L.'
  }[metric];
  all('.product-row').forEach((b,i)=>{
    const row=estimates[i];
    b.querySelector('.product-label small').textContent=row.model+(products[i].reference?'':' · '+row.host);
    b.querySelector('.track span').style.width=(peak?row[metric]/peak*100:0)+'%';
    const [n,u]=measure(metric,row,unitIndex);
    b.querySelector('.result-value strong').textContent=n+' '+u;
    b.querySelector('.result-value small').textContent='≈ '+equivalent(metric,row);
  });
}
function showProduct(i){
  selectedRow=i;
  comparison.focus=i;
  $('focusProduct').value=i;
  renderWater();
  const p=products[i];
  $('productName').textContent=p.name;
  $('variants').hidden=p.reference===true;
  $('variant').replaceChildren();
  p.models.forEach(([name,host],idx)=>$('variant').add(new Option(name+' · '+host,idx)));
  $('variant').value=comparison.models[i];
  renderProduct();
  openDialog('productDetail');
}
function renderProduct(){
  const p=products[selectedRow], r=estimates[selectedRow];
  $('productBasis').textContent=p.reference?'Google measured a median text prompt of 0.24 Wh. The original token mix is unknown.':'This 2025 model estimate is a proxy for '+p.name+'. Selecting another model updates the chart immediately.';
  $('productTotals').replaceChildren();
  keys.forEach(k=>{
    const [n,u]=measure(k,r);
    const line=document.createElement('div');
    line.className='total-line';
    line.innerHTML='<span>'+metrics[k].title+'</span><b>'+n+' '+u+'</b><small>≈ '+equivalent(k,r)+'</small>';
    $('productTotals').append(line);
  });
  $('productMath').textContent=readable(r.prompts)+' prompts per '+state.time+' × '+r.rate+' Wh per prompt ≈ '+measure('energy',r).slice(0,2).join(' ')+'. Grid · '+state.grid+'.';
}
function comparisonCSV(){
  return [
    ['Product','Model','Host','Energy basis','Prompts','Wh per prompt','Energy (kWh)','Carbon (g CO2e)','Water (L)','Air pollution (g NOx)','Electricity equivalent','Carbon equivalent','Water equivalent','NOx equivalent'],
    ...estimates.map((r,i)=>[products[i].name,r.model,r.host,products[i].reference?'Google median, unmatched token mix':'Jegham et al. 2025, Table 4',r.prompts,r.rate,...keys.map(k=>r[k]),...keys.map(k=>equivalent(k,r))]),
    [],['Scope',state.scope],['Name',state.name],['Active AI users',state.users],['Tokens per user',state.tokens],['Input period',state.period],['Results per',state.time],['Total tokens',results.total],['Input tokens per modeled query',sizes[comparison.size][0]],['Output tokens per modeled query',sizes[comparison.size][1]],['Grid',state.grid],['g CO2e/kWh',state.carbon],['g NOx/kWh',state.air],['Cooling L/kWh',state.water],['Scope of estimate','Text inference only. Product scenarios, not measured app totals.'],['Sources','https://arxiv.org/abs/2505.09598','https://arxiv.org/abs/2508.15734']
  ];
}

function readable(n){
  if(n>0 && n<0.001)return '<0.001';
  if(n>=1e15)return n.toExponential(2);
  return n.toLocaleString('en-US',{notation:n>=10000?'compact':'standard',maximumSignificantDigits:3});
}
function quantity(n,unit,plural=unit+'s'){
  return readable(n)+' '+(readable(n)==='1'?unit:plural);
}
function duration(seconds){
  if(seconds>=3600)return quantity(seconds/3600,'hour');
  if(seconds>=60)return quantity(seconds/60,'minute');
  return quantity(seconds,'second');
}
function equivalent(k,r){
  if(k==='energy')return duration(r.energy*100*3600)+' of LED light';
  if(k==='water')return r.water>=75.708?quantity(r.water/75.708,'shower'):quantity(r.water*4,'glass','glasses')+' of water';
  const miles=k==='carbon'?r.carbon/334.793:r.air/0.135;
  return quantity(miles,'mile')+' driven';
}
function contextFor(k,r){
  if(k==='energy')return 'This could power a 10 W LED bulb for '+duration(r.energy*360000)+' or supply about '+quantity(r.energy*1000/15,'phone charge')+' at 15 Wh each.';
  if(k==='carbon')return 'For a similar climate footprint, a gasoline car would travel about '+quantity(r.carbon/334.793,'mile')+'. Burning '+quantity(r.carbon/8887,'US gallon')+' of gasoline also releases about this much CO₂.';
  if(k==='air')return 'A gasoline car emits a similar amount of NOₓ over '+quantity(r.air/0.135,'mile')+', or a diesel bus over '+quantity(r.air/5.174,'mile')+'. The same mass can affect people differently depending on where it’s released, weather and nearby communities.';
  return 'The same volume could fill '+quantity(r.water*4,'glass','glasses')+' of 250 mL each. That’s also '+duration(r.water/9.4635*60)+' of flow from a standard showerhead. The local effect depends on the water source and season.';
}
function renderWater(){
  const r=comparison.active?estimates[comparison.focus]:results;
  $('waterVolume').textContent=measure('water',r).slice(0,2).join(' ')+' per '+state.time;
  $('glasses').textContent=readable(r.water*4);
  $('shower').textContent=r.water>=75.708?quantity(r.water/75.708,'shower'):duration(r.water/9.4635*60);
  $('showerLabel').textContent=r.water>=75.708?'at 8 minutes each':'of shower time';
  $('garden').textContent=r.water<1&&r.water>0?readable(r.water*1000)+' cm²':readable(r.water/10)+' m²';
}

function impacts(energy,s){
  return {energy,carbon:energy*s.carbon,water:energy*s.water,air:energy*s.air};
}
function calculate(s){
  const total = s.tokens * s.users * (periods[s.time] / periods[s.period]);
  const wh = ((100-s.ratio)*s.inputRate + s.ratio*s.outputRate)/100 * s.model;
  const energy = total * wh / 1e6;
  return {total,wh,...impacts(energy,s)};
}
function measure(key,row=results,forced){
  const {units,suffix=''}=metrics[key];
  let n=row[key], i=2;
  if(forced!==undefined)return [round(n*1000**(2-forced)),units[forced]+suffix,forced];
  while(n && n<0.9995 && i>0){n*=1000; i--}
  while(n>=999.5 && i<units.length-1){n/=1000; i++}
  return [round(n),units[i]+suffix,i];
}
function readState(){
  const params = new URLSearchParams(location.hash.slice(1));
  parseComparison(params);
  const s = {...defaults};
  for(const [k,original] of Object.entries(defaults)){
    if(!params.has(k))continue;
    const val = params.get(k);
    if(typeof original==='number'){
      const num = Number(val);
      const max = {users:1e10,tokens:1e15}[k] || Number($(k).max);
      if(k==='model'){if([0.5,1,4].includes(num))s[k]=num}
      else if(Number.isFinite(num) && num>=0 && num<=max)s[k]=k==='users'||k==='tokens'?Math.floor(num):num;
    }else if(k==='name')s.name=val.slice(0,48);
    else if(Object.hasOwn(({scope:scopes,grid:grids})[k]||periods,val))s[k]=val;
  }
  if(s.scope==='Personal'){s.name=''; s.users=1}
  if(s.grid!=='Custom')[s.carbon,s.air]=grids[s.grid];
  state=s;
}
function render(){
  results=calculate(state);
  all('[data-time]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.time===state.time));
  $('slider').value=100*Math.log10(Math.max(state.tokens,1000)/1000);
  $('slider').style.setProperty('--fill',Number($('slider').value)/5+'%');
  $('slider').setAttribute('aria-valuetext',format(state.tokens)+' tokens');
  keys.forEach(k=>{
    const [number,unit]=measure(k);
    $(k+'Equivalent').textContent='≈ '+equivalent(k,results);
    $(k+'Value').innerHTML=number+' <span class="unit">'+unit+'</span>';
  });
  if(comparison.active)renderComparison();
  renderWater();
  const volume=results.total>=1e9?Intl.NumberFormat('en-US',{notation:'compact',maximumSignificantDigits:4}).format(results.total):results.total.toLocaleString('en-US',{maximumSignificantDigits:9});
  const label=state.name.trim();
  $('summary').textContent=(label?label+' · ':'Based on ')+volume+(results.total===1?' token':' tokens')+' per '+state.time;
  $('advLabel').textContent=activeSettings().some(k=>state[k]!==base[k])?'Advanced settings (edited)':'Advanced settings';
}
function activeSettings(){return comparison.active?settings.slice(0,4):settings}
function sync(){
  syncView();
  const personal=state.scope==='Personal';
  $('group').hidden=personal;
  $('usageTitle').textContent=personal?'Your usage':state.scope+' usage';
  $('nameLabel').textContent=state.scope;
  $('tokenLabel').textContent=personal?'Token count':'Tokens per user';
  all('[data-scope]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.scope===state.scope));
  for(const k of ['name','period','model'])$(k).value=state[k];
  for(const k of ['tokens','users'])$(k).value=format(state[k]);
  render();
}
function showSettings(data){
  for(const k of settings)$(k).value=data[k];
  $('multiplier').textContent='The selected model multiplies both base rates by '+state.model+'×.';
}
function showDetails(k){
  const m=metrics[k], [n,u]=measure(k);
  $('detailTitle').textContent=m.title;
  const formula=k==='energy'?round(results.total,8)+' tokens ÷ 1,000 × '+round(results.wh,6)+' Wh':round(results.energy,6)+' kWh × '+round(state[k],6)+' '+m.unit+(m.suffix||'')+'/kWh';
  const note=contextFor(k,results);
  $('explanation').innerHTML='<p>'+m.description+'</p><p class="formula">'+formula+' ≈ '+n+' '+u+'</p><p>'+note+'</p>';
  openDialog('details');
}
function openDialog(id){
  document.querySelector('dialog[open]')?.close();
  if(id==='settings')showSettings(state);
  if(id==='sharing'){
    $('link').value=location.origin+location.pathname+shareHash();
    $('copyStatus').textContent='';
  }
  $(id).setAttribute('aria-label',$(id).querySelector('h2').textContent);
  $(id).showModal();
  $(id).scrollTop=0;
}
function exportCSV(){
  const rows=comparison.active?comparisonCSV():[['Tokenleaf estimate','Value'],['Scope',state.scope],['Name',state.name],['Active AI users',state.users],['Tokens per user',state.tokens],['Input period',state.period],['Model',$('model').selectedOptions[0].text],['Model multiplier',state.model],['Input Wh per 1k tokens',state.inputRate],['Output Wh per 1k tokens',state.outputRate],['Output share (%)',state.ratio],['Grid',state.grid],['g CO2e/kWh',state.carbon],['g NOx/kWh',state.air],['Cooling L/kWh',state.water],['Results per',state.time],['Total tokens',results.total],['Electricity (kWh)',results.energy],['Carbon (g CO2e)',results.carbon],['Water (L)',results.water],['Air pollution (g NOx)',results.air],['Scope of estimate','Text inference only. Illustrative assumptions.']];
  if(!comparison.active)keys.forEach(k=>rows.push([metrics[k].title+' equivalent',equivalent(k,results)]));
  const csv=rows.map(row=>row.map(v=>{
    const s=String(v).replace(/"/g,'""');
    return '"'+(/^\s*[=+@-]/.test(s)?"'":'')+s+'"';
  }).join(',')).join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));
  a.download='tokenleaf-'+(comparison.active?'comparison-':'')+state.scope.toLowerCase()+'-'+state.time+'.csv';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
}
function init(){
  Object.keys(grids).forEach(v=>$('grid').add(new Option(v,v)));
  for(const k of keys){
    const b=document.createElement('button');
    b.className='card '+k;
    b.innerHTML='<span class="metric"><i data-icon="'+k+'"></i>'+metrics[k].title+'<i data-icon="info"></i></span><span class="measure" id="'+k+'Value"></span><span class="everyday" id="'+k+'Equivalent"></span>';
    b.setAttribute('aria-haspopup','dialog');
    b.onclick=()=>showDetails(k);
    document.querySelector('.cards').append(b);
  }
  initComparison();
  all('dialog').forEach(d=>{
    d.insertAdjacentHTML('afterbegin','<button class="close" aria-label="Close"><i data-icon="close"></i></button>');
    d.querySelector('.close').onclick=()=>d.close();
    d.addEventListener('click',e=>{
      const r=d.getBoundingClientRect();
      if(e.target===d && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) d.close();
    });
  });
  all('[data-icon]').forEach(i=>i.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[i.dataset.icon]+'"/></svg>');
  all('[data-open]').forEach(b=>b.onclick=()=>openDialog(b.dataset.open));
  all('[data-scope]').forEach(b=>b.onclick=()=>{
    groupValues[state.scope]={users:state.users,name:state.name};
    const scope=b.dataset.scope;
    Object.assign(state,{scope,users:scopes[scope],name:''},groupValues[scope]);
    sync();
  });
  all('[data-time]').forEach(b=>b.onclick=()=>{state.time=b.dataset.time;render()});
  $('reset').onclick=()=>{
    const scope=state.scope;
    state={...defaults,scope,users:scopes[scope]};
    comparison={...newComparison(),active:comparison.active};
    history.replaceState(null,'',location.pathname+(comparison.active?'#compare':''));sync();
  };
  $('slider').oninput=e=>{
    const exact=10**(3+Number(e.target.value)/100);
    state.tokens=Number(exact.toPrecision(3));
    $('tokens').value=format(state.tokens);render();
  };
  for(const id of ['tokens','users']){
    const input=$(id);
    input.onfocus=()=>input.select();
    input.oninput=()=>{
      const raw=input.value.replaceAll(',','').trim();
      if(!/^\d*$/.test(raw)){input.value=format(state[id]);return}
      const max=id==='users'?1e10:1e15;
      state[id]=Math.min(max,Number(raw));
      if(Number(raw)>max)input.value=format(max);
      render();
    };
    input.onblur=()=>input.value=format(state[id]);
    input.onkeydown=e=>{if(e.key==='Enter')input.blur()};
  }
  $('period').onchange=()=>{state.period=state.time=$('period').value;render()};
  $('model').onchange=()=>{state.model=Number($('model').value);render()};
  $('name').oninput=()=>{state.name=$('name').value;render()};
  $('grid').onchange=()=>{
    if($('grid').value!=='Custom')[$('carbon').value,$('air').value]=grids[$('grid').value];
  };
  $('air').oninput=$('carbon').oninput=()=>$('grid').value='Custom';
  $('defaults').onclick=()=>showSettings(base);
  $('assumptions').onsubmit=e=>{
    e.preventDefault();
    for(const k of activeSettings())state[k]=k==='grid'?$(k).value:Number($(k).value);
    $('settings').close();render();
  };
  $('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText($('link').value);$('copyStatus').textContent='Link copied'}
    catch{$('link').select();$('copyStatus').textContent='Select Copy to copy the link.'}
  };
  $('download').onclick=exportCSV;
  window.onhashchange=()=>{readState();sync()};
  readState();sync();
}
init();
