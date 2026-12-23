'use strict';
const $=id=>document.getElementById(id), inch=n=>n/8+'″', letter=n=>String.fromCharCode(65+n);
const colors=['#17655a','#ac4429','#544a80','#206587','#90591e','#873c60','#496a28'];
let model,exportRows;
function draw(m,plan){
 const {w,h,s,P,g}=m,scale=Math.min(282/w,210/h),x=180-w*scale/2,y=144-h*scale/2;
 const stops=[0,w,w+h,w*2+h,P];
 function xy(n){
   const t=(n+P)%P;
   return [x+scale*(t<w?t:t<w+h?w:t<P-h?P-h-t:0),y+scale*(t<w?0:t<w+h?t-w:t<P-h?h:P-t)];
 }
 let svg='<defs><pattern id="patch" width="42" height="42" patternUnits="userSpaceOnUse"><rect width="42" height="42" fill="#fffbec"/><path d="M0 0H42L21 21 42 42H0L21 21Z" fill="#e1cfab"/><path d="M0 21L21 0 42 21 21 42Z" fill="#b8d3bd"/><path d="M0 21L21 0V42Z" fill="#90b6a8"/></pattern></defs>';
 svg+='<rect x="'+x+'" y="'+y+'" width="'+w*scale+'" height="'+h*scale+'" fill="url(#patch)"/>';
 const path=(a,b,color,width)=>'<polyline fill="none" stroke-linejoin="round" stroke="'+color+'" stroke-width="'+width+'" points="'+[a,...stops.slice(1).concat(stops.slice(1).map(t=>t+P)).filter(t=>t>a&&t<b),b].map(t=>xy(t).join(',')).join(' ')+'"/>';
 for(const r of plan.rows)svg+=path(s+r.at,s+r.at+r.span,colors[r.id%7],14);
 for(const c of stops.slice(0,4))svg+=path(c+P-Math.min(g,P/2),c+P+Math.min(g,P/2),'#ffcb6a',4);
 for(const r of plan.rows){
   let [a,b]=xy(s+r.at),bad=r.dist<g;
   svg+='<g transform="translate('+a+' '+b+')"><title>Start '+letter(r.id)+' · '+inch(r.dist)+' from corner</title><circle r="9" fill="'+(bad?'#b32310':'white')+'" stroke="'+(bad?'white':'#153831')+'" stroke-width="2"/>';
   if(bad)svg+='<path d="M-4 -4L4 4M4 -4L-4 4" stroke="white" stroke-width="2.5"/>';
   if(!r.at)svg+='<path d="M0 -13L-6 -20 0 -27 6 -20Z" fill="#153831"/>';
   svg+='</g>';
 }
 $('board').innerHTML=svg;
}
function show(opt){
 const m=model,p=opt?m.after:m.before;
 $('better').setAttribute('aria-pressed',opt);
 $('original').setAttribute('aria-pressed',!opt);
 $('view').hidden=false;
 $('board').style.display=p?'block':'none';
 $('sheet').hidden=!p;
 $('print').disabled=!p;
 $('notice').className=(!p||p.hits)?'warn':'';
 $('notice').textContent=p?(p.hits?p.hits+' of '+p.rows.length+' joins too close':'All '+p.rows.length+' joins clear')+' · nearest '+inch(p.min):'Last strip too short for the excess. Try Best order.';
 $('stats').textContent='Buffer '+inch(m.g)+' · '+inch(m.w)+' × '+inch(m.h)+(p&&p.hits&&opt?' · Try another closing position or buffer.':'');
 $('seq').replaceChildren();
 if(!p)return;
 draw(m,p);
 $('heading').textContent=opt?'Best sewing order':'Listed sewing order';
 $('summary').textContent='Go clockwise from '+inch(m.s)+' along the top. Measure from the preceding corner on each edge. Join loss '+inch(m.l)+' per strip.';
 const body=document.querySelector('tbody');body.replaceChildren();
 exportRows=[['Width','Height','Closure','Buffer','Join loss','Strip','Raw','Span','Edge','Offset','Corner gap']];
 for(const r of p.rows){
   let c=document.createElement('b');c.textContent=letter(r.id);c.style.background=colors[r.id%7];$('seq').append(c);
   let row=body.insertRow(),edge=['Top','Right','Bottom','Left'][r.edge];
   for(let t of [c.textContent,inch(r.raw),inch(r.span),edge+' + '+inch(r.offset),inch(r.dist)+(r.dist<m.g?' ×':'')])row.insertCell().textContent=t;
   if(r.dist<m.g)row.className='bad';
   exportRows.push([...[m.w,m.h,m.s,m.g,m.l].map(n=>n/8),c.textContent,r.raw/8,r.span/8,edge,r.offset/8,r.dist/8]);
 }
 $('finish').textContent=inch(m.P)+' around · '+inch(m.extra)+' excess on '+letter(p.rows.at(-1).id)+'. '+(m.extra<80?'Little working room. Consider a longer final strip.':'Check tail length for your method.');
}
function run(opt){
 try{model=solve(Object.fromEntries(new FormData($('form'))));$('error').textContent='';show(opt)}
 catch(e){$('error').textContent=e.message;$('view').hidden=$('sheet').hidden=$('print').disabled=true}
}
$('form').oninput=()=>run(false);
$('form').onsubmit=e=>{e.preventDefault();run(true);$('map').scrollIntoView({block:'nearest'})};
$('sample').onclick=()=>{$('form').reset();run(false)};
$('original').onclick=()=>show(false);$('better').onclick=()=>show(true);
$('print').onclick=()=>window.print();
$('save').onclick=()=>{let a=document.createElement('a');a.download='MiterMix.csv';a.href=URL.createObjectURL(new Blob([exportRows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)};
run(false);
