/* Wording only. Mathematical statuses remain the calculator's responsibility. */
(function(root){
 'use strict';
 function resources(result,side){
  return Object.entries(result.components||{}).filter(([,r])=>r.comparison[side]).map(([name])=>name==='money'?'money':'emotional reserves').join(' and ')||'resources';
 }
 function describe(result,config){
  const c=result.comparison;
  if(DeciderScales.hasGeneral(config)&&(c.badGo||c.badStay)){
   const failed=side=>Object.entries(result.components).filter(([,d])=>d.comparison[side]).map(([n])=>DeciderScales.resource(config,n).name.toLowerCase()).join(' and ');
   const text=(label,side)=>label+' includes a possible outcome in which '+failed(side)+' would fall to zero or below.';
   if(c.badGo&&c.badStay)return {signal:'blocked',headline:'Neither choice passes the resource check.',reason:text(config.go,'badGo')+' '+text(config.stay,'badStay')};
   const bad=c.badGo?config.go:config.stay,good=c.badGo?config.stay:config.go,side=c.badGo?'badGo':'badStay';return {signal:c.badGo?'red':'green',headline:good,reason:text(bad,side)+' '+good+' passes this resource check; that does not establish its overall safety or desirability.',warning:text(bad,side)};
  }
  if(c.badGo&&c.badStay)return {signal:'blocked',headline:'Both choices could exhaust your available resources.',reason:config.go+' could exhaust your '+resources(result,'badGo')+'. '+config.stay+' could exhaust your '+resources(result,'badStay')+'. Neither passes the resource check under these assumptions.'};
  if(c.badGo||c.badStay){const bad=c.badGo?config.go:config.stay,good=c.badGo?config.stay:config.go;return {signal:c.badGo?'red':'green',headline:good,reason:bad+' could exhaust your available '+resources(result,c.badGo?'badGo':'badStay')+'. In at least one possible outcome, nothing would remain—or the loss would exceed your available resources. '+good+' passes this check; that does not guarantee practical safety.',warning:bad+' could exhaust your '+resources(result,c.badGo?'badGo':'badStay')+'.'};}
  if(!result.comparisonResolved)return {signal:'unresolved',headline:'The calculation cannot reliably distinguish these choices.',reason:'A clear preference cannot be established at the calculation’s available precision.'};
  if(c.exactTie)return {signal:'equal',headline:'The two choices are equally balanced.',reason:'Neither comes out ahead under these assumptions.'};
  if(result.min<0&&result.max>0)return {signal:'unresolved',headline:'The preferred choice changes with the chance you enter.',reason:'Try a more specific estimate or explore the range before choosing.'};
  return {signal:result.goForIt?'green':'red',headline:result.goForIt?config.go:config.stay};
 }
 function inputProblem(config,answers){
  // Use the same dependencies as translation so a zero-weight dimension stays inactive.
  const depends=(node,key)=>typeof node==='string'?node===key:Array.isArray(node)&&node.slice(1).some(n=>depends(n,key));
  for(const q of config.questions){const dimensions=Object.entries(config.dimensions).filter(([,d])=>Object.values(d.rules).some(n=>depends(n,q.id))).map(([name])=>name);if(dimensions.length&&dimensions.every(name=>config.category==='both'&&config.weights[name]===0))continue;
   const n=answers[q.answer||q.id],name=q.unit==='money'?'amount':q.unit==='percent'?'chance':'answer';
   if(!Number.isFinite(n))return {headline:'More information is needed.',reason:'Complete this answer: '+q.text,question:q.id};
   let reason='';
   if(q.unit==='money'&&!AdaptiveControls.validMoney(q,n))reason='Enter '+(q.allowNegative?'an amount':'a non-negative amount')+' of no more than one trillion, with up to two decimal places.';
   else if(q.unit==='percent'&&(n<0||n>100))reason='Enter a chance between 0% and 100%.';
   else if(q.unit==='feeling'&&(!Number.isInteger(n)||n< -25||n>25))reason='Choose a whole number from −25 to +25.';
   else if(q.unit==='reserve'&&(!Number.isInteger(n)||n<1||n>50))reason=DeciderScales.hasGeneral(config)?'Choose starting resources from 1 to 50.':'Choose emotional reserves from 1 to 50.';
   if(reason)return {headline:'Check this '+name+'.',reason,question:q.id};
  }
  // Positive reserves are required even when zero is a valid monetary amount elsewhere.
  for(const [name,d]of Object.entries(config.dimensions)){if(config.category==='both'&&config.weights[name]===0)continue;const key=d.rules.resources;if(typeof key==='string'&&answers[key]<=0)return {headline:'Check this answer.',reason:'Starting '+(name==='money'?'money':DeciderScales.resource(config,name).startingLabel.toLowerCase())+' must be greater than zero.',question:key};}
  return null;
 }
 root.DeciderPresentation={describe,inputProblem};
})(globalThis);
