/* Presentation and resource terminology only. Numeric input mappings and engines are separate. */
(()=>{'use strict';
const definitions={
 'general-outcome':{id:'general-outcome',unit:'feeling',min:-25,max:25,step:1,anchors:['Disastrous','No change','Excellent'],bands:[[-25,-21,'Disastrous'],[-20,-11,'Very bad'],[-10,-1,'Bad'],[0,0,'No change'],[1,10,'Good'],[11,20,'Very good'],[21,25,'Excellent']]},
 'starting-resource':{id:'starting-resource',unit:'reserve',min:1,max:50,step:1,anchors:['Very fragile','Very strong'],bands:[[1,10,'Very fragile'],[11,20,'Fragile'],[21,30,'Moderately strong'],[31,40,'Strong'],[41,50,'Very strong']]},
 'emotional-outcome':{id:'emotional-outcome',unit:'feeling',min:-25,max:25,step:1,anchors:['Unhappy','Happy']},
 'emotional-reserves':{id:'emotional-reserves',unit:'reserve',min:1,max:50,step:1,anchors:['Running low','Feeling strong'],bands:[[1,10,'Running low'],[11,20,'Some reserve'],[21,30,'Fairly strong'],[31,40,'Strong'],[41,50,'Feeling strong']]},
 probability:{id:'probability',unit:'percent',min:0,max:100,step:1,anchors:['Unlikely','Very likely']}
};
const defaults={money:{id:'money',kind:'money',name:'Money',startingLabel:'Money to fall back on',consequenceLabel:'Financial consequences',outcomeScale:null,startingScale:null},happiness:{id:'emotional-wellbeing',kind:'emotion',name:'Emotional wellbeing',startingLabel:'Emotional reserves',consequenceLabel:'Emotional consequences',outcomeScale:'emotional-outcome',startingScale:'emotional-reserves'}};
function resource(config,name){return {...defaults[name],...config?.resources?.[name]};}
const hasGeneral=c=>Object.keys(c?.dimensions||{}).some(name=>resource(c,name).kind==='general');
const depends=(node,key)=>typeof node==='string'?node===key:Array.isArray(node)&&node.slice(1).some(n=>depends(n,key));
function resourceForQuestion(c,q){const names=Object.entries(c.dimensions).filter(([,d])=>Object.values(d.rules).some(n=>depends(n,q.id))).map(([name])=>name);return names.length===1?resource(c,names[0]):null;}
function scaleFor(c,q){if(q.scale)return definitions[q.scale];if(q.unit==='percent')return definitions.probability;const r=resourceForQuestion(c,q);return definitions[q.unit==='feeling'?(r?.outcomeScale||'emotional-outcome'):q.unit==='reserve'?(r?.startingScale||'emotional-reserves'):''];}
function describe(id,n,options={}){const s=definitions[id];if(!s||!Number.isInteger(n)||n<s.min||n>s.max)return null;if(id==='emotional-outcome')return Experiment6.emotion(n,options.importance);const i=s.bands?.findIndex(([a,b])=>n>=a&&n<=b);return i>=0?(options.labels?.[i]||s.bands[i][2]):String(n);}
function value(c,q,n){const s=scaleFor(c,q);if(!s)return null;const label=describe(s.id,n,{importance:c.importance,labels:q.scaleLabels});if(!label)return null;return s.id==='general-outcome'?label+' · '+(n>0?'+':'')+n:s.id==='starting-resource'?label+' · '+n:label;}
function anchors(c,q){return q.scaleAnchors||scaleFor(c,q)?.anchors||[];}
function category(c){if(!hasGeneral(c))return {money:'Money',happiness:'Happiness',both:'Both'}[c.category];return Object.keys(c.dimensions).filter(n=>c.category!=='both'||c.weights[n]>0).map(n=>resource(c,n).name).join(' + ');}
function validate(c){for(const [name,r]of Object.entries(c.resources||{})){if(!c.dimensions[name]||!r.id||!r.name||!['money','emotion','general'].includes(r.kind))throw Error('Invalid resource configuration');if(r.kind==='general'&&name!=='happiness')throw Error('A General resource uses the existing bounded-resource engine slot.');}for(const q of c.questions){if(q.scale){const s=definitions[q.scale];if(!s||s.unit!==q.unit||q.min!==s.min||q.max!==s.max||q.step!==s.step)throw Error('Invalid scale configuration '+q.id);}if(q.scaleLabels&&q.scaleLabels.length!==scaleFor(c,q)?.bands?.length)throw Error('Invalid scale labels '+q.id);}}
function trace(data,c){if(!hasGeneral(c))return data.translation.trace;return Object.fromEntries(Object.entries(data.translation.trace).map(([n,x])=>[resource(c,n).name,x]));}
function resultDetail(data,c){const r=data.result;if(!hasGeneral(c))return {difference:r.diff,comparison:r.comparison,weights:r.weights,components:r.components};return {difference:r.diff,comparison:r.comparison,weights:Object.fromEntries(Object.entries(r.weights).filter(([,w])=>w>0).map(([n,w])=>[resource(c,n).name,w])),components:Object.fromEntries(Object.entries(r.components).map(([n,v])=>[resource(c,n).name,v]))};}
globalThis.DeciderScales={definitions,resource,resourceForQuestion,scaleFor,describe,value,anchors,category,hasGeneral,validate,trace,resultDetail};})();
