const {test}=require('node:test');const assert=require('node:assert/strict');const Q=require('./engine.js');
function brute(data){
 let best=[-1,-1,Infinity],rows=[];
 function recurse(i,p,c){if(i===data.interviews.length){const x=[rows.length,p,c];if(x[0]>best[0]||x[0]===best[0]&&(x[1]>best[1]||x[1]===best[1]&&x[2]<best[2]))best=x;return;}
 const x=data.interviews[i];for(const slot of x.allowed)for(const room of data.rooms){if(rows.some(a=>a.slot===slot&&(a.room===room||a.candidate===x.candidate||a.panel===x.panel)))continue;rows.push({...x,slot,room});recurse(i+1,p+x.priority,c+data.slots.indexOf(slot));rows.pop();}recurse(i+1,p,c);
 }recurse(0,0,0);return best;
}
function testRandom(Q){
 let seed=17;const r=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 for(let k=0;k<60;k++){const slots=['A','B','C'],rooms=['R1','R2'];const interviews=Array.from({length:5},(_,i)=>({id:'I'+i,candidate:'C'+r(3),panel:'P'+r(3),priority:1+r(5),allowed:slots.filter(()=>r(3)>0)})).map(x=>({...x,allowed:x.allowed.length?x.allowed:[slots[r(3)]]}));const data={slots,rooms,interviews},v=Q.solve(data),actual=[v.scheduled,v.priority,v.assignments.reduce((a,x)=>a+slots.indexOf(x.slot),0)];const expected=brute(data);if(!v.optimal||String(actual)!==String(expected))throw Error('Mismatch in case '+k+': '+actual+' vs '+expected);}
 return 60;
}
test('demo has ten assignments and no resource conflicts',()=>{const d=Q.demo(),r=Q.solve(d);assert.equal(r.scheduled,10);assert.equal(r.optimal,true);assert.equal(r.unassigned[0].id,'I11');const s=new Set();for(const a of r.assignments){assert.ok(d.interviews.find(x=>x.id===a.id).allowed.includes(a.slot));for(const k of [a.slot+'|room|'+a.room,a.slot+'|panel|'+a.panel,a.slot+'|candidate|'+a.candidate]){assert.ok(!s.has(k));s.add(k)}}});
test('branch and bound matches brute-force optimum across 60 seeded instances',()=>assert.equal(testRandom(Q),60));
test('budget exhaustion is explicitly reported',()=>assert.equal(Q.solve(Q.demo(),{limit:1}).optimal,false));
test('invalid data is rejected',()=>{const d=Q.demo();d.interviews[0].allowed=['Not a slot'];assert.throws(()=>Q.solve(d),/allowed slots/)});
