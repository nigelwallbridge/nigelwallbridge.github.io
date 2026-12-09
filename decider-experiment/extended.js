/* Standalone numerical comparison. Decimal representations of supplied JS
 * numbers are treated as inputs. BigInt fixed-point logs use 80 decimal places.
 * This does not recover precision already lost before inputs reach the module. */
(function(root){
 const S=10n**80n,GUARD=10n**8n;
 const abs=x=>x<0n?-x:x;
 function fraction(value){
  const text=String(value).toLowerCase(),[mantissa,expText]=text.split('e');
  const exponent=Number(expText||0),parts=mantissa.split('.');
  let n=BigInt(parts.join('')),places=(parts[1]||'').length-exponent;
  return places>=0?{n,d:10n**BigInt(places)}:{n:n*10n**BigInt(-places),d:1n};
 }
 const add=(a,b)=>({n:a.n*b.d+b.n*a.d,d:a.d*b.d});
 function series(n,d){
  const z=(n-d)*S/(n+d),z2=z*z/S;
  let term=z,sum=z;
  for(let k=3n;k<2001n;k+=2n){term=term*z2/S;const piece=term/k;sum+=piece;if(piece===0n)break;}
  return 2n*sum;
 }
 const LN2=series(2n,1n);
 function logRatio(a,b){
  let n=a.n*b.d,d=a.d*b.n,power=0n;
  if(n<=0n||d<=0n)throw RangeError('Logarithm requires positive terminal resources.');
  while(n>=2n*d){d*=2n;power++;}
  while(n<d){n*=2n;power--;}
  return series(n,d)+power*LN2;
 }
 const original={...root.SIGFI};
 function compare(d){
  const N=fraction(d.resources),p=fraction(d.p),q=fraction(d.q),pd=100n*p.d,qd=100n*q.d,den=pd*qd;
  const weights=[p.n*qd,(pd-p.n)*qd,-q.n*pd,-(qd-q.n)*pd];
  const terminals=['A','B','C','D'].map(k=>add(N,fraction(d.pay[k])));
  const badGo=terminals.slice(0,2).some((x,i)=>weights[i]!==0n&&x.n<=0n),badStay=terminals.slice(2).some((x,i)=>weights[i+2]!==0n&&x.n<=0n);
  if(badGo||badStay)return {difference:badGo?(badStay?0:-Infinity):Infinity,sign:badGo?(badStay?0:-1):1,resolved:true,exactTie:badGo&&badStay,badGo,badStay,method:'separate-probability terminal-resource check'};
  const grouped=[];
  terminals.forEach((x,i)=>{if(!weights[i])return;const g=grouped.find(y=>x.n*y.x.d===y.x.n*x.d);if(g)g.w+=weights[i];else grouped.push({x,w:weights[i]});});
  if(grouped.every(x=>x.w===0n))return {difference:0,sign:0,resolved:true,exactTie:true,badGo:false,badStay:false,method:'exact weighted-distribution equality'};
  // Log ratios against the same positive N avoid subtraction of large full log utilities.
  const total=grouped.reduce((s,g)=>s+(g.w===0n?0n:g.w*logRatio(g.x,N)),0n)/den,resolved=abs(total)>GUARD;
  return {difference:Number(total)/Number(S),sign:resolved?(total>0n?1:-1):0,resolved,exactTie:false,badGo:false,badStay:false,method:'80-decimal separate-probability comparison'};
 }
 function extended(d){return d.extended===true&&d.q!==d.p;}
 function analyse(d){
  if(!extended(d))return original.analyse(d);
  if(![d.p,d.q].every(x=>Number.isFinite(x)&&x>=0&&x<=100))throw RangeError('Both probabilities must be percentages from 0 to 100.');
  if(!Number.isFinite(d.resources)||d.resources<=0||!Object.values(d.pay).every(Number.isFinite))throw RangeError('Use finite outcomes and positive starting resources.');
  const lo=d.uncertain?d.low:d.p,hi=d.uncertain?d.high:d.p;
  if(![lo,hi].every(x=>Number.isFinite(x)&&x>=0&&x<=100)||lo>hi)throw RangeError('Invalid probability range.');
  const comparison=compare(d),cl=compare({...d,p:lo}),ch=compare({...d,p:hi}),comparisonResolved=comparison.resolved&&cl.resolved&&ch.resolved;
  const utility=(x,y,p)=>{const log=z=>d.resources+z>0?Math.log(d.resources+z):-Infinity;return p===0?log(y):p===100?log(x):p/100*log(x)+(1-p/100)*log(y);};
  const {A,B,C,D}=d.pay,go=utility(A,B,d.p),stay=utility(C,D,d.q),min=Math.min(cl.difference,ch.difference),max=Math.max(cl.difference,ch.difference);
  let verdict,reason;
  if(comparison.badGo&&comparison.badStay){verdict='Rework the alternatives';reason='Both choices have a possible outcome that uses up the starting resources.';}
  else if(comparison.badGo){verdict='Hold off on this version';reason='Going ahead has a possible outcome that uses up the starting resources.';}
  else if(comparison.badStay){verdict='Going ahead passes the resource check';reason='The alternative has a possible outcome that uses up the starting resources.';}
  else if(!comparisonResolved){verdict='The numerical comparison is unresolved';reason='The choices are too close to separate reliably at the available precision.';}
  else if(min>0){verdict='Go for it, on these assumptions';reason='Going ahead has higher expected logarithmic utility using its own probability.';}
  else if(max<0){verdict='Hold off, on these assumptions';reason='The alternative has higher expected logarithmic utility using its own probability.';}
  else if(cl.exactTie&&ch.exactTie){verdict='The comparison is evenly balanced';reason='The two choices have equal expected logarithmic utility.';}
  else{verdict='Clarify the uncertainty first';reason='The preferred choice changes across the stated probability range, with the other probability held fixed.';}
  return {p:d.p/100,q:d.q/100,lo:lo/100,hi:hi/100,go,stay,goRange:[utility(A,B,lo),utility(A,B,hi)].sort((a,b)=>a-b),stayRange:[stay,stay],diff:comparison.difference,threshold:null,slope:null,rg:{worst:Math.min(A,B),loss:Math.max(0,-Math.min(A,B)),flag:false,blocked:false},rs:{worst:Math.min(C,D),loss:Math.max(0,-Math.min(C,D)),flag:false,blocked:false},comparison,comparisonResolved,min,max,verdict,reason};
 }
 function quick(d){const r=analyse(d);return {...r,goForIt:!r.comparison.badGo&&(r.comparison.badStay||(r.comparisonResolved&&r.min>0))};}
 function conditional(d,key){
  const evaluate=n=>quick({...d,extended:true,[key]:n,uncertain:false}),a=evaluate(0),b=evaluate(100);
  if(a.comparison.badGo||a.comparison.badStay||b.comparison.badGo||b.comparison.badStay)return {value:null,status:'resource-boundary',reason:'Resource exhaustion limits this probability range. Explore the endpoints directly.'};
  if(a.comparison.exactTie&&b.comparison.exactTie)return {value:null,status:'equal-everywhere'};
  if(!a.comparisonResolved||!b.comparisonResolved)return {value:null,status:'unresolved'};
  if(a.comparison.exactTie)return {value:0,status:'crossing'};if(b.comparison.exactTie)return {value:100,status:'crossing'};
  if(a.comparison.sign===b.comparison.sign)return {value:null,status:'no-crossing'};
  let lo=0,hi=100,r;
  for(let i=0;i<70;i++){const mid=(lo+hi)/2;r=evaluate(mid);if(!r.comparisonResolved||r.comparison.exactTie){lo=hi=mid;break;}if(r.comparison.sign===a.comparison.sign)lo=mid;else hi=mid;}
  return {value:(lo+hi)/2,status:'crossing'};
 }
 function thresholds(d){return {p:conditional(d,'p'),q:conditional(d,'q'),fixedP:d.p,fixedQ:d.q};}
 function resourceThresholds(d){
  if(!extended(d))return original.resourceThresholds(d);
  // Do not reuse the linked-probability resource solver for a different model.
  return {roots:[],equalEverywhere:false,searchLimited:true,unavailable:true,reason:'Use the two conditional probability comparisons for Extended decisions. No linked-probability resource threshold is asserted.'};
 }
 root.DeciderExtended={analyse,quick,compare,thresholds,conditional,original};
 root.SIGFI.analyse=analyse;root.SIGFI.quick=quick;root.SIGFI.resourceThresholds=resourceThresholds;
 if(original.thresholdChart)root.SIGFI.thresholdChart=function(d){if(d.extended)throw Error('Extended graphs must hold the other probability fixed. Use the conditional probability graphs.');return original.thresholdChart(d);};
 if(typeof module!=='undefined')module.exports=root.DeciderExtended;
})(typeof globalThis!=='undefined'?globalThis:this);
