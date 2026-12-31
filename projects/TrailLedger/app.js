'use strict';const T=window.TrailLedger,$=id=>document.getElementById(id);let last=null;
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function render(r){last=r;$('accepted').textContent=r.accepted;$('flags').textContent=r.flags;$('distance').textContent=(r.confirmedDistance/1000).toFixed(2);$('track').replaceChildren();
 const table=el('table'),thead=el('thead'),hr=el('tr');['Leg','Elapsed','Speed','Quality'].forEach(x=>hr.append(el('th',x)));thead.append(hr);table.append(thead);const body=el('tbody');
 for(const l of r.legs){const n=el('span',String(l.from),l.accepted?'':'flagged');n.title='Leg '+l.from+' → '+l.to+': '+(l.accepted?'Accepted':l.reasons.join(', '));$('track').append(n);
  const row=el('tr');row.append(el('td',l.from+' → '+l.to),el('td',l.dt+' s'),el('td',l.speed===null?'Unavailable':l.speed.toFixed(1)+' km/h'),el('td',l.accepted?'Accepted':l.reasons.join('; '),l.accepted?'good':'bad'));body.append(row);}
 table.append(body);$('legs').replaceChildren(table);$('stops').replaceChildren();if(!r.stops.length)$('stops').append(el('p','No accepted stationary interval of at least 60 seconds.','empty'));
 for(const s of r.stops){const box=el('article',undefined,'tile');box.append(el('strong',s.duration+' seconds'),el('p','Samples '+s.from+'–'+s.to+' · consecutive accepted legs at or below 3 km/h.','small'));$('stops').append(box);}
 $('export').disabled=false;
}
function run(){try{$('error').textContent='';render(T.analyze(T.parse($('input').value),{maxSpeed:Number($('speed').value),maxGap:Number($('gap').value),maxAccuracy:Number($('accuracy').value)}));}catch(e){$('error').textContent=e.message;last=null;$('export').disabled=true;['track','legs','stops'].forEach(id=>$(id).replaceChildren());['accepted','flags','distance'].forEach(id=>$(id).textContent='—');}}
function demo(){$('input').value=T.demo();$('speed').value=120;$('gap').value=180;$('accuracy').value=50;run();}
$('audit').addEventListener('click',run);$('sample').addEventListener('click',demo);$('export').addEventListener('click',()=>{if(!last)return;const url=URL.createObjectURL(new Blob([JSON.stringify(T.redact(last),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='trailledger-redacted.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});demo();
