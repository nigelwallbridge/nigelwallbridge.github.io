/* Display ranges only. Answers and calculator precision are never rescaled. */
(function(root){
 'use strict';
 const LIMIT=1e12;
 function validMoney(q,n){return Number.isFinite(n)&&Math.abs(n)<=LIMIT&&(q.allowNegative||n>=0)&&Math.abs(n*100-Math.round(n*100))<=1e-5;}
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
