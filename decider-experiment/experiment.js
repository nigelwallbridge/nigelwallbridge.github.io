/* Presentation-only owner experiment. Calculator and worked examples are unchanged. */
window.DeciderUsage={track(){},isOptedOut:()=>true,isGoogleAllowed:()=>false,setOptOut(){},setGoogleConsent(){}};
document.title='The Decider · Owner experiment';
document.querySelector('body > p.quiet').textContent='The Decider · Experimental preview · 1.20 mathematics';
const experimentRecords=new WeakMap();
function record(){if(!experimentRecords.has(state))experimentRecords.set(state,{touched:new Set()});return experimentRecords.get(state);}
const frame=document.createElement('div');frame.id='decision-perimeter';frame.setAttribute('aria-hidden','true');document.body.append(frame);
// Inherit the original result colours directly, with no new green/red definitions.
for(const [name,kind]of [['go','yes'],['stay','no']]){const sample=document.createElement('div');sample.className='answer '+kind;sample.hidden=true;document.body.append(sample);const style=getComputedStyle(sample);document.documentElement.style.setProperty('--decision-'+name,style.backgroundColor);document.documentElement.style.setProperty('--decision-'+name+'-ink',style.color);sample.remove();}
let lastPreferred=null;
const originalStart=start;
start=function(kind){originalStart(kind);if(kind==='money'&&!state.exampleId){state.limit=100;render();}};
renderWelcome=function(){
 document.body.classList.remove('results');
 app.innerHTML=`<section class="experiment-home"><p class="experiment-tag">Experimental preview</p><h1 class="brand-title"><span class="brand-the">The</span>Decider<span>.</span></h1><p class="brand-strapline">There is a best choice. Let’s find it.</p><p class="lede">What do you want to decide?</p><div class="choices entry-routes"><button class="choice money" id="build-own"><svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><rect x="10" y="10" width="44" height="44" rx="12" stroke="currentColor" stroke-width="3"/><path d="M32 21v22M21 32h22" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg><span><b>Build my own decision</b><small>Start with something on your mind.</small></span><span class="entry-arrow" aria-hidden="true">→</span></button><button class="choice happiness" id="explore-examples"><svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M12 23h40m-9-9 9 9-9 9M52 42H12m9-9-9 9 9 9" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><span><b>Explore and flex a worked example</b><small>Start with the numbers. See what changes.</small></span><span class="entry-arrow" aria-hidden="true">→</span></button></div></section>`;
 document.getElementById('build-own').onclick=enterOwnDecision;document.getElementById('explore-examples').onclick=()=>visitPage('examples');
};
const originalRender=render;render=function(){originalRender();enhanceExperiment();};
function radioChoices(control,values,current,wordFor){
 const question=control.closest('.question'),heading=question.querySelector('label').textContent;
 // Keep exact loaded values between the existing quick-choice anchors; never snap example inputs.
 if(!values.includes(current))values=[...values,current].sort((a,b)=>a-b);
 control.type='hidden';question.querySelector('.qhead').hidden=true;question.querySelector('.ends').hidden=true;
 const field=document.createElement('fieldset');field.className='tap-choices';field.dataset.for=control.id;
 field.innerHTML='<legend>'+escapeText(heading)+'</legend><div class="radio-grid">'+values.map(n=>`<label><input type="radio" name="tap-${control.id}" value="${n}" ${current===n?'checked':''}><span><b>${escapeText(wordFor(n))}</b><small>${n} points</small></span></label>`).join('')+'</div>';
 field.onchange=e=>{control.value=e.target.value;control.dispatchEvent(new Event('input',{bubbles:true}));};question.append(field);
}
function categoryChoices(){
 const select=document.getElementById('importance'),field=select.closest('.importance-field');
 const group=document.createElement('fieldset');group.className='category-choices';group.innerHTML='<legend>'+field.querySelector('label').textContent+'</legend><div class="category-grid">'+importanceLevels.map(level=>`<label><input type="radio" name="importance-choice" value="${escapeText(level)}" ${state.importance===level?'checked':''}><span>${escapeText(level)}</span></label>`).join('')+'</div>';
 select.hidden=true;field.querySelector('label').hidden=true;document.getElementById('importance-hint').hidden=true;
 group.onchange=e=>{select.value=e.target.value;select.dispatchEvent(new Event('change',{bubbles:true}));};field.append(group);
}
function moneyEntry(k){
 const range=document.getElementById(k),question=range.closest('.question'),label=question.querySelector('label').textContent,exact=document.getElementById('amount-'+k),holder=exact.parentElement;
 range.type='hidden';question.hidden=true;
 for(const node of [...holder.childNodes])if(node!==exact)node.remove();
 const title=document.createElement('span');title.textContent=label;holder.prepend(title);exact.inputMode='decimal';
}
function enhanceExperiment(){
 document.getElementById('experiment-feedback')?.remove();
 if(screen===7){document.querySelectorAll('.example-card').forEach(card=>{card.querySelector('.example-read').textContent='Flex this example →';card.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();e.stopPropagation();startWorkedExample(DeciderExamples.items.find(x=>card.getAttribute('href')==='#example/'+x.id),true);};});const filter=document.getElementById('example-filter'),change=filter.onchange;filter.onchange=e=>{change(e);enhanceExperiment();};}
 const decisionView=[1,2,3,8].includes(screen);document.body.classList.toggle('decision-view',decisionView);
 if(!decisionView){setSignal('idle');return;}
 const panel=document.createElement('aside');panel.id='experiment-feedback';panel.setAttribute('aria-label','Live decision');panel.innerHTML='<div class="live-heading"><small id="live-phase"></small><strong id="live-verdict" role="status" aria-live="polite"></strong></div><details id="live-assumptions"><summary>See inputs</summary><div id="live-inputs"></div></details>';document.body.append(panel);
 if(screen===1){
  const rec=record(),money=state.kind==='money',guidance=document.querySelector('.guidance');if(guidance)guidance.textContent=money?'Net gains or losses after costs. Use the same currency and period.':'How would each outcome feel? Choose the closest description.';
  if(money){for(const k of [...outcomeKeys(),'limit'])moneyEntry(k);document.getElementById('exact-p').parentElement.hidden=true;}
  else{categoryChoices();for(const k of outcomeKeys())radioChoices(document.getElementById(k),[-25,-20,-15,-10,-5,0,5,10,15,20,25],state.pay[k],emotion);radioChoices(document.getElementById('limit'),[5,15,25,35,45],state.limit,robustness);}
  document.getElementById('p').step='any';document.querySelector('.mode-control > span:first-child').textContent='Same outcome';document.querySelector('.mode-control > span:last-child').textContent='Two outcomes';
  const title=document.getElementById('title');if(title)title.placeholder='What are you deciding?';
  const mode=document.getElementById('mode'),change=mode.onchange;mode.onchange=e=>{rec.touched.add('mode');change(e);};
  document.querySelectorAll('.neutral-label,.resource-help,.risk-caption,.quiet.confirmation').forEach(el=>el.hidden=true);
  app.oninput=e=>{const id=e.target.id;if(id==='title')return;const key=id==='exact-p'?'p':id.startsWith('amount-')?id.slice(7):id;if([...outcomeKeys(),'p','limit'].includes(key)){rec.touched.add(key);if(state.mode==='simplified'&&key==='C')rec.touched.add('D');}paintFeedback();};
 }else app.oninput=null;
 paintFeedback();
}
function signalFor(r){
 if(r.comparison.badGo&&r.comparison.badStay)return ['blocked','Neither choice passes the resource check'];
 if(r.comparison.badGo)return ['red','Alternative favoured · going ahead exhausts resources'];
 if(r.comparison.badStay)return ['green','Going ahead favoured · alternative exhausts resources'];
 if(!r.comparisonResolved)return ['unresolved','Too close to resolve reliably'];
 if(r.comparison.exactTie)return ['equal','Evenly balanced'];
 if(r.min>0)return ['green','Going ahead favoured'];if(r.max<0)return ['red','Alternative favoured'];return ['unresolved','Clarify the uncertainty'];
}
function setSignal(signal){const preferred=['green','red'].includes(signal),flipped=preferred&&lastPreferred&&lastPreferred!==signal;document.body.dataset.signal=signal;if(flipped&&!matchMedia('(prefers-reduced-motion: reduce)').matches){frame.getAnimations().forEach(a=>a.cancel());frame.animate([{opacity:.45},{opacity:1}],{duration:460,easing:'ease-out',iterations:1});}if(preferred)lastPreferred=signal;else if(!document.body.classList.contains('decision-view'))lastPreferred=null;}
function paintFeedback(){
 const example=screen===8?DeciderExamples.items.find(e=>e.id===currentExampleId):null;if(screen===8&&!example){setSignal('idle');return;}
 const data=example?DeciderExamples.stateFor(example):state,rec=example?{touched:new Set()}:record(),input={...data,resources:data.limit??data.resources,capacity:data.limit??data.resources,pay:{...data.pay}};
 const active=rec.touched.size>0||!!data.exampleId||!!example||screen===2||screen===3,money=data.kind==='money',fmt=n=>money?new Intl.NumberFormat('en-GB',{style:'currency',currency:data.currency,maximumFractionDigits:0}).format(n):n+' points';
 const names={p:'First-scenario chance',limit:money?'Starting financial resources':'Starting emotional reserves'};
 document.getElementById('live-inputs').innerHTML='<ul>'+['A','B','C','D','p','limit'].map(k=>{const value=k==='p'?data.p:k==='limit'?input.resources:data.pay[k],name=names[k]||DeciderLabels.question(data,k)||({A:'Go ahead · first scenario',B:'Go ahead · second scenario',C:'Alternative · first scenario',D:'Alternative · second scenario'})[k],origin=rec.touched.has(k)?'Adjusted':data.exampleId||example?'Example value':'Starting value';return `<li><span>${escapeText(name)}</span><b>${k==='p'?value+'%':escapeText(fmt(value))}</b><small>${origin}${k==='D'&&data.mode==='simplified'?' · same as C':''}</small></li>`;}).join('')+'</ul>';
 const invalid=screen===1&&[...app.querySelectorAll('input[type=number]')].some(el=>el.value===''||!el.validity.valid);let signal='idle',message='Change an answer to see what shifts',result;
 if(active){if(invalid)message='Finish entering your numbers';else try{result=SIGFI.quick(input);[signal,message]=signalFor(result);}catch{message='Enter positive starting resources';}}
 setSignal(signal);document.getElementById('live-phase').textContent=example||data.exampleId?'Example exploration':screen===2||screen===3?'Current inputs':'Provisional · starting values remain editable';document.getElementById('live-verdict').textContent=message;
 if(screen===2&&result&&!['green','red'].includes(signal)){document.querySelector('.answer h1').textContent=message;document.querySelector('.answer-reason').textContent=result.reason;document.querySelector('.answer .signal').hidden=true;}
}
skipWelcome=()=>false;if(!location.hash||location.hash==='#welcome'){screen=6;render();}else render();
