/* Reversible presentation overlay. Calculator and worked-example files are unchanged. */
window.DeciderUsage={track(){},isOptedOut:()=>true,isGoogleAllowed:()=>false,setOptOut(){},setGoogleConsent(){}};
document.title='The Decider · Owner experiment';
document.querySelector('body > p.quiet').textContent='The Decider · 1.20 mathematics · engagement experiment 1';
const experimentRecords=new WeakMap();
function record(){if(!experimentRecords.has(state))experimentRecords.set(state,{touched:new Set(),flex:!!state.exampleId});return experimentRecords.get(state);}
const originalStart=start;
start=function(kind){originalStart(kind);if(kind==='money'&&!state.exampleId){state.limit=100;render();}};
renderWelcome=function(){
 document.body.classList.remove('results');
 app.innerHTML=`<section class="experiment-home"><p class="experiment-tag">Owner test · experimental version</p><h1>What do you want<br>to decide?</h1><p>Try an idea. Change an assumption. See what shifts.</p><div class="entry-routes"><button id="build-own"><span class="entry-symbol" aria-hidden="true">＋</span><strong>Build my own decision</strong><span>Start with something on your mind.</span><b>Let’s begin →</b></button><button id="explore-examples"><span class="entry-symbol" aria-hidden="true">↔</span><strong>Explore and flex a worked example</strong><span>All the numbers are ready. Make them move.</span><b>Find an example →</b></button></div><p class="quiet">Money and Happiness, kept separate.<br>The existing Decider mathematics, with a new way in.</p></section>`;
 document.getElementById('build-own').onclick=enterOwnDecision;
 document.getElementById('explore-examples').onclick=()=>visitPage('examples');
};
const originalRender=render;
render=function(){originalRender();enhanceExperiment();};
function choiceButtons(range,values,label){
 const field=document.createElement('fieldset');field.className='tap-choices';field.dataset.for=range.id;
 field.innerHTML='<legend>'+escapeText(label)+'</legend>'+values.map(([n,text])=>`<label><input type="radio" name="tap-${range.id}" value="${n}" ${+range.value===n?'checked':''}><span>${escapeText(text)}<small>${n}${range.id==='p'?'%':' points'}</small></span></label>`).join('');
 field.onchange=e=>{range.value=e.target.value;range.dispatchEvent(new Event('input',{bubbles:true}));};
 range.closest('.question').after(field);
 return field;
}
function enhanceExperiment(){
 document.getElementById('experiment-feedback')?.remove();document.body.dataset.signal='idle';
 if(screen===7){
  document.querySelectorAll('.example-card').forEach(card=>{card.querySelector('.example-read').textContent='Flex this example →';card.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();e.stopPropagation();startWorkedExample(DeciderExamples.items.find(x=>card.getAttribute('href')==='#example/'+x.id),true);};});
  const filter=document.getElementById('example-filter'),change=filter.onchange;filter.onchange=e=>{change(e);enhanceExperiment();};
 }
 if(screen!==1&&screen!==2)return;
 const rec=record();
 if(state.exampleId&&!rec.exampleRecognized){rec.flex=true;rec.exampleRecognized=true;}
 const panel=document.createElement('aside');panel.id='experiment-feedback';panel.setAttribute('aria-label','Live mathematical feedback');
 panel.innerHTML='<strong id="live-verdict" role="status" aria-live="polite"></strong><details id="live-assumptions"><summary>Inputs &amp; provisional values</summary><div id="live-inputs"></div></details>';
 document.body.append(panel);
 if(screen===1){
  const bar=document.createElement('div');bar.className='experiment-toolbar';
  bar.innerHTML=`<p>${state.exampleId?'Example assumptions are loaded. Change anything to explore.':'Tap a choice to start. Untouched values are provisional.'}</p><label class="flex-toggle"><input id="flex-controls" type="checkbox" ${rec.flex?'checked':''}> Fine-tune with sliders</label>`;
  document.querySelector('.questions').before(bar);
  document.getElementById('flex-controls').onchange=e=>{rec.flex=e.target.checked;render();};
  const mode=document.getElementById('mode'),changeMode=mode.onchange;mode.onchange=e=>{rec.touched.add('mode');changeMode(e);};
  document.body.classList.toggle('tap-mode',!rec.flex);
  for(const k of outcomeKeys())if(state.kind==='happiness'){
   const values=[-25,-20,-15,-10,-5,0,5,10,15,20,25].map(n=>[n,emotion(n)]);
   choiceButtons(document.getElementById(k),values,'Choose a feeling · exact points shown');
  }
  choiceButtons(document.getElementById('p'),[[10,'Unlikely'],[25,'Possible'],[50,'Even chance'],[75,'Likely'],[90,'Very likely']],'A starting estimate · or fine-tune');
  if(state.kind==='happiness')choiceButtons(document.getElementById('limit'),[5,15,25,35,45].map(n=>[n,robustness(n)]),'Choose your reserves · exact points shown');
  const approve=document.createElement('label');approve.className='accept-assumptions';
  approve.innerHTML='<input id="accept-assumptions" type="checkbox"> I have reviewed the inputs, including any starting values I kept.';
  document.querySelector('.sticky-action').before(approve);
  const decide=document.getElementById('decide'),original=decide.onclick;
  decide.onclick=()=>{if(!document.getElementById('accept-assumptions').checked){document.getElementById('error').textContent='Review the inputs and tick the confirmation before completing your decision.';approve.scrollIntoView({block:'center'});return;}original();};
  // Run after the app's existing input handlers; the engine sees the actual stored values.
  app.oninput=e=>{
   const id=e.target.id;if(id==='title'||id==='flex-controls'||id==='accept-assumptions')return;
   const key=id==='exact-p'?'p':id.startsWith('amount-')?id.slice(7):id;
   if([...outcomeKeys(),'p','limit'].includes(key)){rec.touched.add(key);if(state.mode==='simplified'&&key==='C')rec.touched.add('D');}
   syncChoices();paintFeedback();
  };
 }else{app.oninput=null;document.body.classList.remove('tap-mode');}
 syncChoices();paintFeedback();
}
function syncChoices(){document.querySelectorAll('.tap-choices').forEach(f=>{const k=f.dataset.for,v=k==='p'?state.p:k==='limit'?state.limit:state.pay[k];f.querySelectorAll('input').forEach(r=>r.checked=+r.value===v);});}
function signalFor(r){
 if(r.comparison.badGo&&r.comparison.badStay)return ['blocked','Neither choice passes the resource check'];
 if(r.comparison.badGo)return ['red','Alternative favoured · going ahead exhausts resources'];
 if(r.comparison.badStay)return ['green','Going ahead favoured · alternative exhausts resources'];
 if(!r.comparisonResolved)return ['unresolved','Too close to resolve reliably'];
 if(r.comparison.exactTie)return ['equal','Evenly balanced'];
 if(r.min>0)return ['green','Going ahead favoured'];
 if(r.max<0)return ['red','Alternative favoured'];
 return ['unresolved','Clarify the uncertainty'];
}
function paintFeedback(){
 const rec=record(),active=rec.touched.size>0||!!state.exampleId||screen===2;
 const input={...state,resources:state.limit,capacity:state.limit,pay:{...state.pay}};
 const fields=['A','B','C','D','p','limit'];
 const names={A:scenarioQuestion('A')||'Go ahead · first scenario',B:scenarioQuestion('B')||'Go ahead · second scenario',C:scenarioQuestion('C')||'Alternative · first scenario',D:scenarioQuestion('D')||'Alternative · second scenario',p:'First-scenario chance',limit:state.kind==='money'?'Starting financial resources':'Starting emotional reserves'};
 const list=fields.map(k=>{const value=k==='p'?state.p:k==='limit'?state.limit:state.pay[k];const origin=rec.touched.has(k)?'Your adjustment':state.exampleId?'Example assumption':'Provisional starting value';return `<li><span>${escapeText(names[k])}</span><b>${k==='p'?value+'%':state.kind==='money'?escapeText(format(value)):value+' points'}</b><small>${origin}${k==='D'&&state.mode==='simplified'?' · linked to C in simplified mode':''}</small></li>`;}).join('');
 document.getElementById('live-inputs').innerHTML='<p>All six engine inputs. Emotional choices select the exact point displayed, not a new weighting or a measured feeling.</p><ul>'+list+'</ul>';
 const invalid=screen===1&&[...app.querySelectorAll('input[type=number]')].some(el=>el.value===''||!el.validity.valid);
 let signal='idle',message='Change an answer to see the live comparison';
 if(active){
  if(invalid){message='Finish the highlighted numbers to compare';}
  else try{[signal,message]=signalFor(SIGFI.quick(input));}catch{message='Enter positive starting resources to compare';}
 }
 document.body.dataset.signal=signal;
 const phase=screen===2?'Reviewed inputs':state.exampleId?'Example exploration':'Provisional preview';
 document.getElementById('live-verdict').textContent=active?phase+' · '+message:message;
 // Correct presentation of special outcomes without changing the legacy calculator.
 if(screen===2&&!['green','red'].includes(signal)){
  document.querySelector('.answer h1').textContent=message;
  document.querySelector('.answer-reason').textContent=SIGFI.quick(input).reason;
  document.querySelector('.answer .signal').hidden=true;
 }
}
// Welcome preference from the public app must not hide the experiment's entry routes.
skipWelcome=()=>false;
if(!location.hash||location.hash==='#welcome'){screen=6;render();}else render();

