/* Display ranges only. Answers and calculator precision are never rescaled. */
(function(root){
 'use strict';
 const LIMIT=1e12;
 // Check decimal places directly: multiplying large valid amounts by 100 can leave a floating-point residue.
 function validMoney(q,n){if(!Number.isFinite(n)||Math.abs(n)>LIMIT||!q.allowNegative&&n<0)return false;const [coefficient,exponent='0']=String(Math.abs(n)).toLowerCase().split('e');return (coefficient.split('.')[1]?.length||0)-Number(exponent)<=2;}
 function roundedLimit(n){
  if(n<=0)return .01;
  const cents=Math.ceil(n*100),power=10**Math.floor(Math.log10(cents));
  return Math.min(LIMIT,[1,2,5,10].map(k=>k*power).find(x=>x>=cents)/100);
 }
 function include(q,bounds,n){
  const b={...bounds};
  if(q.unit==='money'&&validMoney(q,n)){
   if(n>b.max)b.max=roundedLimit(n);
   if(n<b.min)b.min=-roundedLimit(-n);
  }else if(q.unit==='percent'&&Number.isFinite(n)&&n>=0&&n<=100)b.max=Math.max(b.max,n);
  return b;
 }
 function bounds(q,n,saved){return include(q,saved||{min:q.min,max:q.max},n);}
 function expand(q,b,side='max'){
  if(q.unit!=='money')return {...b};
  if(side==='min'&&q.allowNegative)return {...b,min:-roundedLimit(Math.max(.01,-b.min*2))};
  return {...b,max:roundedLimit(Math.max(.01,b.max*2))};
 }
 root.AdaptiveControls={LIMIT,validMoney,bounds,include,expand};
})(globalThis);
