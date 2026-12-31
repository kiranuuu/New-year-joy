(function(root){
'use strict';
function createFaultAtlas(){
 const median=a=>{const b=a.slice().sort((x,y)=>x-y),mid=b.length>>1;return b.length%2?b[mid]:(b[mid-1]+b[mid])/2;};
 const mad=(a,m)=>median(a.map(x=>Math.abs(x-m)));
 function parse(jsonl){
  if(typeof jsonl!=='string'||jsonl.length>250000)throw Error('Paste JSON Lines under 250 KB.');
  const lines=jsonl.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!lines.length||lines.length>2000)throw Error('Provide 1–2,000 non-empty log lines.');
  return lines.map((l,i)=>{
   let o;try{o=JSON.parse(l)}catch{throw Error('Line '+(i+1)+': invalid JSON');}
   if(!o||typeof o.ts!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/.test(o.ts)||!Number.isFinite(Date.parse(o.ts)))throw Error('Line '+(i+1)+': timestamp must be UTC ISO-8601.');
   if(['service','trace_id','message'].some(k=>typeof o[k]!=='string'||!o[k].trim()||o[k].length>(k==='message'?500:80)))throw Error('Line '+(i+1)+': service, trace_id and message are required.');
   const level=typeof o.level==='string'?o.level.toUpperCase():'';
   if(!['DEBUG','INFO','WARN','ERROR'].includes(level)||typeof o.duration_ms!=='number'||!Number.isFinite(o.duration_ms)||o.duration_ms<0||o.duration_ms>1e7)throw Error('Line '+(i+1)+': invalid level or duration_ms.');
   return {ts:o.ts,t:Date.parse(o.ts),service:o.service,trace_id:o.trace_id,message:o.message,level,duration_ms:o.duration_ms};
  });
 }
 const minute=t=>Math.floor(t/60000)*60000;
 const ISO=t=>new Date(t).toISOString();
 function analyze(entries,cutoff){
  if(typeof cutoff==='string')cutoff=Date.parse(cutoff);
  if(!Number.isFinite(cutoff)||cutoff%60000!==0)throw Error('Baseline cutoff must be a whole UTC minute.');
  const groups=new Map();
  for(const e of entries){const k=JSON.stringify([e.service,minute(e.t)]);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(e);}
  const buckets=Array.from(groups.values()).map(events=>({service:events[0].service,t:minute(events[0].t),count:events.length,errorRate:events.filter(e=>e.level==='ERROR').length/events.length,latency:median(events.map(e=>e.duration_ms))}));
  const services=[...new Set(entries.map(e=>e.service))].sort(),alerts=[],profiles=[];
  for(const service of services){
   const base=buckets.filter(b=>b.service===service&&b.t<cutoff&&b.count>=4);
   const cur=buckets.filter(b=>b.service===service&&b.t>=cutoff&&b.count>=4);
   if(base.length<4){profiles.push({service,status:'Insufficient baseline',windows:base.length});continue;}
   const e=median(base.map(b=>b.errorRate)),l=median(base.map(b=>b.latency));
   const es=Math.max(.05,1.4826*mad(base.map(b=>b.errorRate),e)),ls=Math.max(10,l*.05,1.4826*mad(base.map(b=>b.latency),l));
   profiles.push({service,status:'Ready',windows:base.length,errorRate:e,latency:l,errorScale:es,latencyScale:ls});
   for(const b of cur){
    const reasons=[],ez=(b.errorRate-e)/es,lz=(b.latency-l)/ls;
    if(ez>=3.5&&b.errorRate>=.15)reasons.push({metric:'Error rate',score:ez,current:b.errorRate,baseline:e,unit:'ratio'});
    if(lz>=3.5&&b.latency-l>=20)reasons.push({metric:'Median latency',score:lz,current:b.latency,baseline:l,unit:'ms'});
    if(reasons.length)alerts.push({service,t:b.t,time:ISO(b.t),count:b.count,score:Math.max(...reasons.map(r=>r.score)),reasons});
   }
  }
  alerts.sort((a,b)=>b.score-a.score||a.t-b.t||a.service.localeCompare(b.service));
  const affected=new Set(alerts.map(a=>JSON.stringify([a.service,a.t]))), traces=new Map();
  for(const e of entries)if(e.t>=cutoff){if(!traces.has(e.trace_id))traces.set(e.trace_id,[]);traces.get(e.trace_id).push(e);}
  const leads=[];
  for(const [traceId,events] of traces){
   if(!events.some(e=>affected.has(JSON.stringify([e.service,minute(e.t)]))))continue;
   const sorted=events.slice().sort((a,b)=>a.t-b.t||a.service.localeCompare(b.service));
   const errors=sorted.filter(e=>e.level==='ERROR'),serviceCount=new Set(sorted.map(e=>e.service)).size;
   if(!errors.length||serviceCount<2)continue;
   leads.push({traceId,firstError:errors[0],services:serviceCount,events:sorted,errors:errors.length});
  }
  leads.sort((a,b)=>b.services-a.services||b.errors-a.errors||a.firstError.t-b.firstError.t);
  return {alerts,profiles,leads:leads.slice(0,20),total:entries.length,baselineCount:entries.filter(e=>e.t<cutoff).length,monitorCount:entries.filter(e=>e.t>=cutoff).length,thinWindows:buckets.filter(b=>b.count<4).length};
 }
 function demo(){
  const base=Date.UTC(2026,0,1,10,0,0),rows=[];
  const names=['gateway','checkout','inventory'];for(let m=0;m<9;m++)for(let n=0;n<6;n++)for(let s=0;s<names.length;s++){
   const incident=m===7&&n<4&&s>0, slow=m===7&&s>0;
   rows.push({ts:ISO(base+m*60000+n*7000+(2-s)*180),service:names[s],trace_id:'T-'+m+'-'+n,level:incident?'ERROR':'INFO',duration_ms:slow?320+s*45+n*9:50+s*25+(n%3)*3+(m%2)*2,message:incident?(s===2?'Inventory reservation timed out':'Checkout dependency unavailable'):'Request completed'});
  }
  return {text:rows.map(x=>JSON.stringify(x)).join('\n'),cutoff:ISO(base+6*60000)};
 }
 return {parse,analyze,demo,median};
}
const api=createFaultAtlas();if(typeof module==='object'&&module.exports)module.exports=api;else root.FaultAtlas=api;
})(typeof window==='object'?window:this);
