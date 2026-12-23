const {test}=require('node:test'),a=require('node:assert/strict'),{solve,ticks}=require('../docs/plan');
const base={width:30,height:40,start:15,gap:3,loss:2.5,strips:'17.5,42.5,32.5,42.5,27.5'};
test('four corners become clear',()=>{
 const p=solve(base);
 a.equal(p.before.hits,4);a.equal(p.after.min,80);a.equal(p.after.hits,0);
 a.equal(p.extra,80);a.equal(p.after.rows.reduce((t,r)=>t+r.span,0),1120);
 a.deepEqual(p.after.rows.map(r=>r.id),[4,3,2,1,0])
});
test('exhaustive comparison at all 29 whole-inch closures',()=>{
 const lengths=[15,40,30,40,25];
 for(let s=1;s<30;s++){
  let count=0,best=-1;
  function walk(at,xs,score){
   if(!xs.length){count++;best=Math.max(score,best);return}
   const p=(at+s)%140,d=Math.min(...[0,30,70,100,140].map(x=>Math.abs(x-p)));
   xs.forEach((x,i)=>walk(at+x,xs.filter((_,j)=>i!==j),Math.min(score,d)));
  }
  walk(0,lengths,140);a.equal(count,120);a.equal(solve({...base,start:s}).after.min,best*8)
 }
});
test('impossible closure and exact threshold',()=>{
 a.ok(solve({...base,start:1}).after.hits);a.equal(solve({...base,gap:10}).after.hits,0)
});
test('input failures',()=>{
 for(let e of [{start:30},{gap:0},{height:-1},{width:'a'},{strips:'30,31'},{strips:'1 40 200'},{strips:'145 145'},{strips:'20 '.repeat(17)}])a.throws(()=>solve({...base,...e}));
 a.throws(()=>ticks(2.3));a.equal(ticks('2.375'),19)
});
test('reorders when last cannot absorb excess',()=>{
 const p=solve({...base,strips:'72.5 77.5 7.5'});a.equal(p.before,null);a.ok(p.after.rows.at(-1).span>0);
});
test('sixteen equal strips remain distinct',()=>{const p=solve({...base,width:40,height:40,strips:'12.5 '.repeat(16)});a.equal(new Set(p.after.rows.map(r=>r.id)).size,16)});
