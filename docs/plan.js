'use strict';
// All distances stored in eighths so a join on a corner stays exactly there.
function ticks(x){
  const n=Number(x)*8;
  if(!/^\d+(\.\d+)?$/.test(String(x).trim())||!Number.isInteger(n)||n>8000)
    throw Error("Use decimals in ⅛-inch steps from 0 to 1000 (like 12.375).");
  return n;
}
function solve({width,height,start,gap,loss,strips}){
  const [w,h,s,g,l]=[width,height,start,gap,loss].map(ticks);
  if(w<32||h<32||s<=0||s>=w||!g)throw Error("Use sides of at least 4″, a closure inside the top edge and a positive buffer.");
  const P=2*(w+h), corners=[0,w,w+h,2*w+h,P];
  const distance=d=>Math.min(...corners.map(x=>Math.abs(x-((d+s)%P))));
  const a=strips.trim().split(/[,;\s]+/).map(ticks);
  if(a.length<2||a.length>16)throw Error("Enter 2–16 strip lengths, in order.");
  const len=a.map(x=>x-l);
  if(len.some(x=>x<8))throw Error("Each strip must leave at least 1″ after join loss.");
  const size=1<<len.length, total=new Int32Array(size);
  for(let m=1;m<size;m++)total[m]=total[m&(m-1)]+len[31-Math.clz32(m&-m)];
  const full=size-1,extra=total[full]-P;
  if(extra<0)throw Error('Short by '+(-extra/8)+'″ after joins. Lengthen a strip or add another (allow for its join).');
  if(Math.max(...len)-extra<8)throw Error("Too much excess for one last strip. Remove a scrap or shorten your list.");
  // Subsets fix the next join location regardless of order. Retain only
  // the path with the best worst clearance for each reachable subset.
  const best=new Int32Array(size).fill(-1),via=new Int8Array(size);
  best[0]=distance(0);
  for(let m=1;m<size;m++){
    if(m!==full&&total[m]>P-8)continue;
    const d=m===full?distance(0):distance(total[m]);
    for(let b=m;b;b&=b-1){
      const bit=b&-b,score=Math.min(best[m^bit],d);
      if(score>best[m]){best[m]=score;via[m]=31-Math.clz32(bit)}
    }
  }
  const order=[];
  for(let m=full;m;m^=1<<via[m])order.unshift(via[m]);
  function trace(ids){
    let at=0;
    const rows=ids.map((id,i)=>{
      const span=len[id]-(i===ids.length-1?extra:0);
      if(span<8)return null;
      const p=(s+at)%P, edge=corners.findIndex(k=>k>p)-1;
      const row={id,at,span,raw:a[id],edge,offset:p-corners[edge],dist:distance(at)};
      at+=span;return row;
    });
    return rows.includes(null)?null:{rows,min:Math.min(...rows.map(r=>r.dist)),hits:rows.filter(r=>r.dist<g).length};
  }
  return {w,h,s,g,l,P,extra,before:trace(a.map((_,i)=>i)),after:trace(order)};
}
if(typeof module!=='undefined')module.exports={solve,ticks};
