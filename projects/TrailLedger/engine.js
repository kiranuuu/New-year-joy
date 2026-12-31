(function(root){
'use strict';
function createTrailLedger(){
 const R=6371008.8, rad=x=>x*Math.PI/180;
 function haversine(a,b){const dLat=rad(b.lat-a.lat),dLon=rad(b.lon-a.lon),lat1=rad(a.lat),lat2=rad(b.lat);const h=Math.sin(dLat/2)**2+Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)**2;return 2*R*Math.asin(Math.sqrt(Math.min(1,Math.max(0,h))));}
 function parse(text){
  const o=JSON.parse(text);if(!Array.isArray(o)||o.length<2||o.length>1000)throw Error('Provide 2–1,000 GPS samples in a JSON array.');
  return o.map((x,i)=>{
   if(!x||typeof x.t!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/.test(x.t)||!Number.isFinite(Date.parse(x.t)))throw Error('Sample '+(i+1)+': invalid UTC timestamp.');
   if(!Number.isFinite(x.lat)||Math.abs(x.lat)>90||!Number.isFinite(x.lon)||Math.abs(x.lon)>180||!Number.isFinite(x.accuracy_m)||x.accuracy_m<0||x.accuracy_m>10000)throw Error('Sample '+(i+1)+': invalid coordinates or accuracy.');
   return {...x,ms:Date.parse(x.t),index:i};
  });
 }
 function analyze(points,{maxSpeed=120,maxGap=180,maxAccuracy=50,stopSpeed=3,stopSeconds=60}={}){
  if(![maxSpeed,maxGap,maxAccuracy,stopSpeed,stopSeconds].every(x=>Number.isFinite(x)&&x>0))throw Error('Quality thresholds must be positive numbers.');
  let confirmedDistance=0,validDuration=0,flags=0,stops=[],stop=null;
  const legs=[];
  function finishStop(){if(stop&&stop.duration>=stopSeconds)stops.push(stop);stop=null;}
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],dt=(b.ms-a.ms)/1000,distance=haversine(a,b),speed=dt>0?distance/dt*3.6:null;
   // Accuracy radii are approximate; lower bound is a diagnostic conservative estimate, not a formal confidence interval.
   const lowerDistance=Math.max(0,distance-a.accuracy_m-b.accuracy_m);
   const lowerSpeed=dt>0?lowerDistance/dt*3.6:null;
   const reasons=[];
   if(dt<=0)reasons.push('Non-increasing timestamp');
   if(dt>maxGap)reasons.push('Sampling gap');
   if(Math.max(a.accuracy_m,b.accuracy_m)>maxAccuracy)reasons.push('Low location accuracy');
   if(lowerSpeed!==null&&lowerSpeed>maxSpeed)reasons.push('Implausible speed under configured threshold');
   const accepted=!reasons.length;
   if(!accepted){flags++;finishStop();}
   else{
    confirmedDistance+=distance;validDuration+=dt;
    if(speed<=stopSpeed){
     if(!stop)stop={from:a.index+1,to:b.index+1,start:a.t,end:b.t,duration:dt};else{stop.to=b.index+1;stop.end=b.t;stop.duration+=dt;}
    }else finishStop();
   }
   legs.push({from:a.index+1,to:b.index+1,t:b.t,dt,distance,speed,lowerSpeed,accepted,reasons});
  }
  finishStop();
  return {legs,flags,accepted:legs.length-flags,confirmedDistance,validDuration,stops,samples:points.length};
 }
 function demo(){
  const lat=17,lon=79,base=Date.UTC(2026,0,1,9,0,0),seq=[
   [0,0,0,6],[30,.001,0,6],[60,.002,0,6],[90,.00201,0,6],[120,.00202,0,6],[150,.00203,0,6],[180,.003,0,7],[210,.25,.1,7],[240,.004,0,8],[540,.005,0,10],[570,.006,0,130],[600,.007,0,7],[630,.008,0,7]
  ];
  return JSON.stringify(seq.map(([s,x,y,accuracy_m])=>({t:new Date(base+s*1000).toISOString(),lat:lat+x,lon:lon+y,accuracy_m})),null,2);
 }
 function redact(result){return {samples:result.samples,accepted:result.accepted,flagged:result.flags,acceptedDistanceKm:+(result.confirmedDistance/1000).toFixed(3),acceptedDurationSeconds:result.validDuration,stops:result.stops.map(x=>({fromSample:x.from,toSample:x.to,durationSeconds:x.duration})),legs:result.legs.map(x=>({fromSample:x.from,toSample:x.to,elapsedSeconds:x.dt,approxDistanceM:Math.round(x.distance),speedKmh:x.speed===null?null:+x.speed.toFixed(1),status:x.accepted?'accepted':'flagged',reasons:x.reasons}))};}
 return {haversine,parse,analyze,demo,redact};
}
const api=createTrailLedger();if(typeof module==='object'&&module.exports)module.exports=api;else root.TrailLedger=api;
})(typeof window==='object'?window:this);
