'use strict';
const paths = {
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
function calculate(s){
  const total = s.tokens * s.users * (periods[s.time] / periods[s.period]);
  const wh = ((100-s.ratio)*s.inputRate + s.ratio*s.outputRate)/100 * s.model;
  const energy = total * wh / 1e6;
  return {total,wh,energy,carbon:energy*s.carbon,water:energy*s.water,air:energy*s.air};
}
function measure(key){
  const {units,suffix=''}=metrics[key];
  let n=results[key], i=2;
  while(n && n<0.9995 && i>0){n*=1000; i--}
  while(n>=999.5 && i<units.length-1){n/=1000; i++}
  return [round(n),units[i]+suffix];
}
function readState(){
  const params = new URLSearchParams(location.hash.slice(1));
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
    $(k+'Value').innerHTML=number+' <span class="unit">'+unit+'</span>';
  });
  const volume=results.total>=1e9?Intl.NumberFormat('en-US',{notation:'compact',maximumSignificantDigits:4}).format(results.total):results.total.toLocaleString('en-US',{maximumSignificantDigits:9});
  const label=state.name.trim();
  $('summary').textContent=(label?label+' · ':'Based on ')+volume+(results.total===1?' token':' tokens')+' per '+state.time;
  $('advLabel').textContent=settings.some(k=>state[k]!==base[k])?'Advanced settings (edited)':'Advanced settings';
}
function sync(){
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
  let note='';
  if(k==='energy'){
    note='At 15 Wh per phone charge, that’s about '+round(results.energy*1000/15)+' full charges.';
  }else if(k==='water'){
    note='That’s the volume of about '+round(results.water*2)+' half-liter bottles.';
  }else{
    note='Electricity grid · '+state.grid;
  }
  $('explanation').innerHTML='<p>'+m.description+'</p><p class="formula">'+formula+' ≈ '+n+' '+u+'</p><p>'+note+'</p>';
  openDialog('details');
}
function openDialog(id){
  document.querySelector('dialog[open]')?.close();
  if(id==='settings')showSettings(state);
  if(id==='sharing'){
    $('link').value=location.origin+location.pathname+'#'+new URLSearchParams(state).toString();
    $('copyStatus').textContent='';
  }
  $(id).showModal();
  $(id).scrollTop=0;
}
function exportCSV(){
  const rows=[['Tokenleaf estimate','Value'],['Scope',state.scope],['Name',state.name],['Active AI users',state.users],['Tokens per user',state.tokens],['Input period',state.period],['Model',$('model').selectedOptions[0].text],['Model multiplier',state.model],['Input Wh per 1k tokens',state.inputRate],['Output Wh per 1k tokens',state.outputRate],['Output share (%)',state.ratio],['Grid',state.grid],['g CO2e/kWh',state.carbon],['g NOx/kWh',state.air],['Cooling L/kWh',state.water],['Results per',state.time],['Total tokens',results.total],['Electricity (kWh)',results.energy],['Carbon (g CO2e)',results.carbon],['Water (L)',results.water],['Air pollution (g NOx)',results.air],['Scope of estimate','Text inference only. Illustrative assumptions.']];
  const csv=rows.map(row=>row.map(v=>{
    const s=String(v).replace(/"/g,'""');
    return '"'+(/^\s*[=+@-]/.test(s)?"'":'')+s+'"';
  }).join(',')).join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));
  a.download='tokenleaf-'+state.scope.toLowerCase()+'-'+state.time+'.csv';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
}
function init(){
  Object.keys(grids).forEach(v=>$('grid').add(new Option(v,v)));
  for(const k of keys){
    const b=document.createElement('button');
    b.className='card '+k;
    b.innerHTML='<span class="metric"><i data-icon="'+k+'"></i>'+metrics[k].title+'<i data-icon="info"></i></span><span class="measure" id="'+k+'Value"></span>';
    b.setAttribute('aria-haspopup','dialog');
    b.onclick=()=>showDetails(k);
    document.querySelector('.cards').append(b);
  }
  all('dialog').forEach(d=>{
    d.insertAdjacentHTML('afterbegin','<button class="close" aria-label="Close"><i data-icon="close"></i></button>');
    d.setAttribute('aria-label',d.querySelector('h2').textContent||'Calculation details');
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
    history.replaceState(null,'',location.pathname);sync();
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
    for(const k of settings)state[k]=k==='grid'?$(k).value:Number($(k).value);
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
