/* Read-only exploration of translated inputs using the existing calculator.
 * One parameter changes at a time; weights and every other input stay fixed.
 * Bounded sampled plots never claim exhaustive threshold discovery. */
(function(root){
 'use strict';
 const clone=structuredClone,esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function axes(input){
  const active=Object.entries(input).filter(([name,d])=>['money','happiness'].includes(name)&&d&&!(input.category==='both'&&input.weights[name]===0));
  const all=[];
  for(const [name,d]of active){all.push({id:name+'.resources',name,key:'resources',title:name==='money'?'Money in reserve':'Emotional reserves',unit:name==='money'?'money':'reserve',current:d.resources});}
  // Shared answer labels are discovered from translation, not assumed because numbers match.
  return all;
 }
 function options(config,input){
  const list=axes(input),probs=new Map();
  for(const [name,d]of Object.entries(config.dimensions)){if(input.category==='both'&&input.weights[name]===0)continue;
   for(const key of ['p',...(input[name].extended?['q']:[])]){const rule=d.rules[key],complement=Array.isArray(rule)&&rule[0]==='percentComplement',answer=complement?rule[1]:rule;if(typeof answer!=='string')continue;let item=probs.get(answer);if(!item){const question=config.questions.find(q=>q.id===answer);item={id:answer,key,unit:'percent',title:question?.text||'Chance of the first outcome',current:complement?100-input[name][key]:input[name][key],targets:[]};probs.set(answer,item);}item.targets.push({name,key,complement});}
  }
  list.push(...probs.values());return list;
 }
 function inputAt(input,axis,value){const d=clone(input);if(axis.targets)for(const t of axis.targets)d[t.name][t.key]=t.complement?100-value:value;else d[axis.name][axis.key]=value;return d;}
 function point(input,axis,value){try{const r=DecisionMath.calculate(inputAt(input,axis,value)),c=r.comparison;return {value,diff:r.diff,sign:c.sign,badGo:!!c.badGo,badStay:!!c.badStay,resolved:r.comparisonResolved,equal:c.exactTie};}catch{return {value,diff:null,error:true,resolved:false};}}
 function domain(input,axis){
  if(axis.unit==='percent')return {min:0,max:100,scale:'linear'};
  if(axis.unit==='reserve')return {min:1,max:50,scale:'linear'};
  const current=axis.current,anchors=[current];
  if(input.category!=='both'&&!input[axis.name].extended){const t=SIGFI.resourceThresholds(input[axis.name]);for(const r of t.roots||[])if(Number.isFinite(r.N)&&r.N>0&&r.N<=1e12)anchors.push(r.N);}
  const min=Math.max(.01,Math.min(...anchors)/10),max=Math.min(1e12,Math.max(...anchors)*4);
  return {min,max:Math.max(min*1.01,max),scale:'log',anchors};
 }
 function build(input,axis){
  const range=domain(input,axis),transform=n=>range.scale==='log'?Math.log(n):n,inverse=n=>range.scale==='log'?Math.exp(n):n;
  const values=Array.from({length:101},(_,i)=>inverse(transform(range.min)+(transform(range.max)-transform(range.min))*i/100));
  values.push(axis.current,...(range.anchors||[]));
  const samples=[...new Set(values)].sort((a,b)=>a-b).map(n=>point(input,axis,n)),switches=[];
  // Bracket resolved preferences across an admissible interval. An unresolved
  // point can locate an approximate crossing, but is never called exact equality.
  let previous=null;
  for(const b of samples){if(!admissible(b)){previous=null;continue;}if(!b.resolved||!b.sign)continue;const a=previous;previous=b;if(!a||a.sign===b.sign)continue;let lo=a.value,hi=b.value,left=a;
   for(let j=0;j<48;j++){const mid=inverse((transform(lo)+transform(hi))/2),m=point(input,axis,mid);if(!admissible(m))break;if(!m.resolved||m.equal){lo=hi=mid;break;}if(m.sign===left.sign)lo=mid;else hi=mid;}
   const value=(lo+hi)/2;if(!switches.some(n=>Math.abs(n-value)<Math.max(1,Math.abs(value))*1e-10))switches.push(value);
  }
  // An exact zero sampled between preferences is also a switching point.
  for(let i=1;i<samples.length-1;i++)if(samples[i].equal&&admissible(samples[i-1])&&admissible(samples[i+1])&&samples[i-1].sign*samples[i+1].sign<0&&!switches.some(n=>Math.abs(n-samples[i].value)<Math.max(1,Math.abs(n))*1e-10))switches.push(samples[i].value);
  return {range,axis,samples,switches,current:point(input,axis,axis.current)};
 }
 function admissible(p){return !p.error&&!p.badGo&&!p.badStay&&Number.isFinite(p.diff);}
 function format(n,axis,currency){return axis.unit==='money'?new Intl.NumberFormat('en-GB',{style:'currency',currency:currency||'GBP',maximumSignificantDigits:5}).format(n):new Intl.NumberFormat('en-GB',{maximumSignificantDigits:5}).format(n)+(axis.unit==='percent'?'%':'');}
 function chart(data,config){
  const {range,axis,samples,switches,current}=data,tr=n=>range.scale==='log'?Math.log(n):n,x=n=>48+272*(tr(n)-tr(range.min))/(tr(range.max)-tr(range.min));
  const finite=samples.filter(admissible),amplitude=Math.max(1e-12,...finite.map(p=>Math.abs(p.diff)))*1.12,y=n=>130-90*n/amplitude;
  const path=positive=>{let open=false;return samples.map(p=>{if(!admissible(p)||!p.resolved){open=false;return '';}const cmd=open?'L':'M';open=true;return cmd+x(p.value).toFixed(3)+','+y(positive?p.diff:0).toFixed(3);}).join(' ');};
  const blocked=samples.map((p,i)=>{if(admissible(p))return '';const left=i?((x(samples[i-1].value)+x(p.value))/2):48,right=i<samples.length-1?((x(samples[i+1].value)+x(p.value))/2):320;return '<rect x="'+left+'" y="32" width="'+Math.max(0,right-left)+'" height="196" fill="var(--muted)" opacity=".14"/>';}).join('');
  const special=samples.some(p=>!admissible(p)),allEqual=finite.length===samples.length&&samples.every(p=>p.equal),status=allEqual?'The choices remain equally balanced across the range shown.':switches.length?'Approximate switching '+(switches.length===1?'point: ':'points: ')+switches.map(n=>format(n,axis,config.currency)).join(', ')+'.':'No switching point found in the range shown.';
  const combined=config.category==='both',caption=(combined?'The combined comparison uses the configured money and emotional weights. ':'')+'Only '+axis.title.replace(/\?$/,'').toLowerCase()+' changes. All other answers'+(combined?' and weights':'')+' stay fixed.';
  const accessible=axis.title+'. '+status+' Current answer: '+format(axis.current,axis,config.currency)+'. '+(special?'Shaded areas cannot support a reliable comparison. ':'')+caption;
  const marks=switches.map(n=>'<line x1="'+x(n)+'" x2="'+x(n)+'" y1="32" y2="228" stroke="var(--lime)" stroke-dasharray="3 4"/>').join('');
  return '<figure class="decision-graph"><figcaption>'+esc(axis.title)+'</figcaption><p class="fine">'+esc(caption)+'</p><svg viewBox="0 0 360 280" role="img" aria-label="'+esc(accessible)+'"><title>'+esc(accessible)+'</title>'+blocked+'<text x="48" y="21" fill="currentColor" font-size="11">'+(config.nonPrescriptive?'Higher illustrative score: ':'Favours ')+''+esc(config.go)+'</text><text x="48" y="248" fill="currentColor" font-size="11">'+(config.nonPrescriptive?'Higher illustrative score: ':'Favours ')+''+esc(config.stay)+'</text><path d="M48 32 V228 H320" fill="none" stroke="var(--muted)"/>'+marks+'<path class="alternative-curve" d="'+path(false)+'" fill="none" stroke="var(--peach, #ffac8b)" stroke-width="2" stroke-dasharray="5 3"/><path class="comparison-curve" d="'+path(true)+'" fill="none" stroke="var(--lime)" stroke-width="2.5"/><line class="current-marker" x1="'+x(axis.current)+'" x2="'+x(axis.current)+'" y1="32" y2="228" stroke="white" stroke-width="1.5"/>'+(admissible(current)?'<circle class="current-point" cx="'+x(axis.current)+'" cy="'+y(current.diff)+'" r="4" fill="white"/>':'')+'<text x="48" y="270" font-size="11" fill="currentColor">'+esc(format(range.min,axis,config.currency))+'</text><text x="320" y="270" text-anchor="end" font-size="11" fill="currentColor">'+esc(format(range.max,axis,config.currency))+'</text></svg><p class="graph-current">Current answer: '+esc(format(axis.current,axis,config.currency))+'</p><p class="graph-status">'+esc(status)+'</p><p class="fine">The green line above the dashed line favours '+esc(config.go.toLowerCase())+'; below it favours '+esc(config.stay.toLowerCase())+'. White marks your current answer.'+(special?' Shaded areas include resource-exhausting outcomes or comparisons that cannot be resolved.':'')+(range.scale==='log'?' The money scale is compressed to show a wider range.':'')+' Switching points are approximate; this is a bounded plot, not an exhaustive search.</p>'+(finite.length?'':'<p>No reliable comparison can be plotted in this range. Check the resource warnings.</p>')+'</figure>';
 }
 function mount(container,config,input,selection){const choices=options(config,input);if(!choices.length){container.textContent='There is no active comparison to plot.';return;}let chosen=choices.find(a=>a.id===selection)||choices[0];container.innerHTML='<label class="graph-picker">Explore<select aria-label="Assumption to explore">'+choices.map(a=>'<option value="'+esc(a.id)+'" '+(a.id===chosen.id?'selected':'')+'>'+esc(a.title)+'</option>').join('')+'</select></label><div class="graph-output"></div>';const output=container.querySelector('.graph-output');function draw(){const data=build(input,chosen);output.innerHTML=chart(data,config);container.dataset.axis=chosen.id;}container.querySelector('select').onchange=e=>{chosen=choices.find(a=>a.id===e.target.value);draw();};draw();}
 root.DeciderGraphs={options,inputAt,point,domain,build,chart,mount};
})(globalThis);
