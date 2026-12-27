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
 function weightsFor(weights={money:.5,happiness:.5}){const values=[weights.money,weights.happiness];if(!values.every(v=>Number.isFinite(v)&&v>=0&&v<=1))throw RangeError('Weights must be finite and non-negative.');const [a,b]=values.map(fraction);if(a.n*b.d+b.n*a.d!==a.d*b.d)throw RangeError('Weights must sum exactly to one.');return weights;}
 const mul=(a,b)=>({n:a.n*b.n,d:a.d*b.d});
 function combinedCompare(inputs,weights){
  const grouped=[];
  for(const name of ['money','happiness']){if(weights[name]===0)continue;const d=inputs[name],N=fraction(d.resources),p=fraction(d.p),q=fraction(d.extended?d.q:d.p),w=fraction(weights[name]);
   const probabilities=[{n:p.n,d:p.d*100n},{n:p.d*100n-p.n,d:p.d*100n},{n:-q.n,d:q.d*100n},{n:-(q.d*100n-q.n),d:q.d*100n}];
   for(const [i,key]of ['A','B','C','D'].entries()){if(probabilities[i].n===0n)continue;const terminal=add(N,fraction(d.pay[key]));let ratio={n:terminal.n*N.d,d:terminal.d*N.n},coefficient=mul(w,probabilities[i]);if(ratio.n<=0n)throw RangeError('Inadmissible outcomes must be handled before combining utilities.');if(ratio.n===ratio.d)continue;if(ratio.n<ratio.d){ratio={n:ratio.d,d:ratio.n};coefficient.n=-coefficient.n;}const group=grouped.find(g=>g.ratio.n*ratio.d===ratio.n*g.ratio.d);if(group)group.coefficient=add(group.coefficient,coefficient);else grouped.push({ratio,coefficient});}
  }
  if(grouped.every(g=>g.coefficient.n===0n))return {difference:0,sign:0,resolved:true,exactTie:true,method:'exact cancellation of weighted log ratios'};
  const total=grouped.reduce((sum,g)=>sum+(g.coefficient.n===0n?0n:g.coefficient.n*logRatio(g.ratio,{n:1n,d:1n})/g.coefficient.d),0n),resolved=abs(total)>GUARD;
  return {difference:Number(total)/Number(S),sign:resolved?(total>0n?1:-1):0,resolved,exactTie:false,method:'80-decimal weighted log-ratio comparison'};
 }
 function calculate(input){
  if(!['money','happiness','both'].includes(input.category))throw Error('Unknown decision category.');
  const weights=input.category==='both'?weightsFor(input.weights):{money:input.category==='money'?1:0,happiness:input.category==='happiness'?1:0},active=['money','happiness'].filter(name=>weights[name]>0),components={};
  for(const name of active){if(!input[name])throw Error('Missing active dimension: '+name);components[name]=root.SIGFI.quick(input[name]);}
  if(active.length===1){const result=components[active[0]];return {...result,category:input.category,weights:{...weights},components,activeDimensions:active,zeroWeightPolicy:'An exactly zero-weight dimension is inactive: no contribution, validation or admissibility veto.'};}
  const badGo=active.some(name=>components[name].comparison.badGo),badStay=active.some(name=>components[name].comparison.badStay);
  let comparison;
  if(badGo||badStay)comparison={difference:null,sign:badGo?(badStay?0:-1):1,resolved:true,exactTie:false,method:'union of admissibility checks across active dimensions'};
  else comparison=combinedCompare(input,weights);
  comparison={...comparison,badGo,badStay};const diff=comparison.difference;
  const reason=badGo&&badStay?'Each choice has a possible outcome that exhausts resources in at least one active dimension.':badGo?'Going ahead exhausts financial or emotional resources in a possible outcome.':badStay?'The alternative exhausts financial or emotional resources in a possible outcome.':!comparison.resolved?'The combined comparison is too close to resolve reliably.':comparison.exactTie?'The weighted comparison is exactly balanced.':'The recommendation combines the independently calculated financial and emotional utility differences.';
  return {category:input.category,weights:{...weights},components,activeDimensions:active,diff,min:diff,max:diff,comparison,comparisonResolved:comparison.resolved,goForIt:!badGo&&(badStay||comparison.resolved&&comparison.sign>0),reason,zeroWeightPolicy:'An exactly zero-weight dimension is inactive: no contribution, validation or admissibility veto.'};
 }
 root.DecisionMath={calculate,combinedCompare,weightsFor,precisionPlaces:80};
})(globalThis);
