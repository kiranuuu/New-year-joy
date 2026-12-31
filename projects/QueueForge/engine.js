(function(root){
'use strict';
function createQueueForge(){
 function validate(data){
  if(!data||!Array.isArray(data.slots)||!Array.isArray(data.rooms)||!Array.isArray(data.interviews))throw Error('Provide slots, rooms and interviews arrays.');
  function labels(a,max,name){if(a.length<1||a.length>max||a.some(x=>typeof x!=='string'||!x.trim()||x.length>60)||new Set(a).size!==a.length)throw Error(name+' must contain 1–'+max+' unique short labels.');}
  labels(data.slots,12,'Slots');labels(data.rooms,6,'Rooms');
  if(data.interviews.length<1||data.interviews.length>16)throw Error('Provide 1–16 interviews.');
  const ids=new Set();
  for(const x of data.interviews){
   if(!x||['id','candidate','panel'].some(k=>typeof x[k]!=='string'||!x[k].trim()||x[k].length>60)||ids.has(x.id))throw Error('Each interview needs a unique id, candidate and panel label.');
   ids.add(x.id);
   if(!Number.isInteger(x.priority)||x.priority<1||x.priority>5)throw Error(x.id+': priority must be 1–5.');
   if(!Array.isArray(x.allowed)||!x.allowed.length||x.allowed.some(s=>!data.slots.includes(s))||new Set(x.allowed).size!==x.allowed.length)throw Error(x.id+': allowed slots must be unique labels from slots.');
  }
  return data;
 }
 function solve(data,{limit=75000}={}){
  validate(data);
  const {slots,rooms,interviews}=data;
  const requests=interviews.map(x=>({...x,choices:x.allowed.map(s=>slots.indexOf(s)).sort((a,b)=>a-b)}));
  const occupied=slots.map(()=>({rooms:new Set(),candidates:new Set(),panels:new Set()}));
  const schedule=[];let best={rows:[],count:0,priority:0,slotCost:Infinity},nodes=0,limited=false;
  function better(count,p,c){return count>best.count||count===best.count&&(p>best.priority||p===best.priority&&c<best.slotCost);}
  function options(x){
   return x.choices.flatMap(i=>{
    const s=occupied[i];if(s.candidates.has(x.candidate)||s.panels.has(x.panel)||s.rooms.size===rooms.length)return [];
    const room=rooms.find(r=>!s.rooms.has(r));return [{i,room}];
   });
  }
  function search(remaining,p,c){
   if(better(schedule.length,p,c))best={rows:schedule.map(r=>({...r})),count:schedule.length,priority:p,slotCost:c};
   if(nodes>=limit){limited=true;return;}nodes++;
   if(!remaining.length)return;
   const cap=schedule.length+remaining.length;
   if(cap<best.count||cap===best.count&&p+remaining.reduce((s,x)=>s+x.priority,0)<best.priority)return;
   const ordered=remaining.map(x=>({x,opts:options(x)})).sort((a,b)=>a.opts.length-b.opts.length||b.x.priority-a.x.priority||a.x.id.localeCompare(b.x.id));
   const {x,opts}=ordered[0],rest=remaining.filter(y=>y.id!==x.id);
   for(const {i,room} of opts){
    if(limited)break;
    const s=occupied[i];s.rooms.add(room);s.candidates.add(x.candidate);s.panels.add(x.panel);
    schedule.push({id:x.id,candidate:x.candidate,panel:x.panel,priority:x.priority,slot:slots[i],room});
    search(rest,p+x.priority,c+i);schedule.pop();s.rooms.delete(room);s.candidates.delete(x.candidate);s.panels.delete(x.panel);
   }
   if(!limited)search(rest,p,c);
  }
  search(requests,0,0);
  const assigned=new Set(best.rows.map(r=>r.id)),unassigned=interviews.filter(x=>!assigned.has(x.id)).map(x=>({
   id:x.id,candidate:x.candidate,panel:x.panel,available:x.allowed.map(slot=>{
    const r=best.rows.filter(a=>a.slot===slot);return {slot,blockers:[...(r.some(a=>a.candidate===x.candidate)?['candidate already booked']:[]),...(r.some(a=>a.panel===x.panel)?['panel already booked']:[]),...(r.length===rooms.length?['all rooms occupied']:[])]};
   })
  }));
  best.rows.sort((a,b)=>slots.indexOf(a.slot)-slots.indexOf(b.slot)||a.room.localeCompare(b.room));
  return {assignments:best.rows,unassigned,scheduled:best.count,total:interviews.length,priority:best.priority,nodes,optimal:!limited};
 }
 function demo(){return {slots:['09:00','09:30','10:00','10:30','11:00'],rooms:['R1','R2'],interviews:[
  {id:'I01',candidate:'C01',panel:'Backend',priority:5,allowed:['09:00','09:30']},
  {id:'I02',candidate:'C02',panel:'Backend',priority:3,allowed:['09:00']},
  {id:'I03',candidate:'C03',panel:'ML',priority:4,allowed:['09:00','09:30','10:00']},
  {id:'I04',candidate:'C01',panel:'ML',priority:5,allowed:['09:30','10:00']},
  {id:'I05',candidate:'C04',panel:'Frontend',priority:2,allowed:['09:00','09:30']},
  {id:'I06',candidate:'C05',panel:'Backend',priority:4,allowed:['10:00','10:30']},
  {id:'I07',candidate:'C06',panel:'ML',priority:2,allowed:['10:00','10:30']},
  {id:'I08',candidate:'C07',panel:'Frontend',priority:4,allowed:['10:30','11:00']},
  {id:'I09',candidate:'C02',panel:'Frontend',priority:3,allowed:['09:00','10:30','11:00']},
  {id:'I10',candidate:'C08',panel:'Backend',priority:5,allowed:['11:00']},
  {id:'I11',candidate:'C09',panel:'Backend',priority:1,allowed:['11:00']}
 ]};}
 return {validate,solve,demo};
}
const api=createQueueForge();if(typeof module==='object'&&module.exports)module.exports=api;else root.QueueForge=api;
})(typeof window==='object'?window:this);
