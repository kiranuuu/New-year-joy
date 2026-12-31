'use strict';
const F=window.FaultAtlas,$=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const format=(value,unit)=>unit==='ratio'?(100*value).toFixed(1)+'%':value.toFixed(1)+' ms';
function render(r){
 $('records').textContent=r.total;$('alerts').textContent=r.alerts.length;$('traces').textContent=r.leads.length;
 $('summary').textContent=r.baselineCount+' baseline records · '+r.monitorCount+' monitoring records · '+r.thinWindows+' sparse windows skipped';
 $('incidents').replaceChildren();
 if(!r.alerts.length)$('incidents').append(el('p','No windows crossed the thresholds. This is not proof of health.','empty'));
 for(const a of r.alerts){const box=el('article',undefined,'tile');box.append(el('strong',a.service+' · '+a.time.slice(11,16)+' UTC'),el('p',a.count+' records · anomaly score '+a.score.toFixed(1),'small'));
  for(const x of a.reasons){const metric=el('div',undefined,'metric'),bar=el('div',undefined,'bar'),fill=el('i');fill.style.width=Math.min(100,x.score*12)+'%';bar.append(fill);metric.append(el('span',x.metric),el('b',format(x.current,x.unit)),bar);box.append(metric,el('p','Baseline '+format(x.baseline,x.unit)+' · score '+x.score.toFixed(1),'small'));}
  $('incidents').append(box);
 }
 const t=el('table'),head=el('thead'),hr=el('tr');['Service','Usable minutes','Error rate','Median latency'].forEach(x=>hr.append(el('th',x)));head.append(hr);t.append(head);
 const body=el('tbody');
 for(const p of r.profiles){const row=el('tr');row.append(el('td',p.service),el('td',String(p.windows)));if(p.status==='Ready'){row.append(el('td',format(p.errorRate,'ratio')),el('td',format(p.latency,'ms')));}else{const c=el('td',p.status,'small');c.colSpan=2;row.append(c);}body.append(row);}t.append(body);$('profiles').replaceChildren(t);
 $('leads').replaceChildren();if(!r.leads.length)$('leads').append(el('p','No affected cross-service error traces found.','empty'));
 for(const l of r.leads){const details=el('details',undefined,'tile');details.append(el('summary',l.traceId+' · '+l.firstError.service+' recorded first error'));details.append(el('p',l.errors+' errors across '+l.services+' services','small'));const trace=el('div',undefined,'trace');for(const e of l.events){trace.append(el('p',e.ts.slice(11,23)+' · '+e.service+' · '+e.level+' · '+e.duration_ms+' ms — '+e.message,e.level==='ERROR'?'warn':'small'));}details.append(trace);$('leads').append(details);}
}
function run(){try{$('error').textContent='';render(F.analyze(F.parse($('logs').value),$('cutoff').value));}catch(e){$('error').textContent=e.message;['incidents','profiles','leads'].forEach(id=>$(id).replaceChildren());$('summary').textContent='No valid analysis';['records','alerts','traces'].forEach(id=>$(id).textContent='—');}}
function demo(){const d=F.demo();$('logs').value=d.text;$('cutoff').value=d.cutoff;run();}
$('analyze').addEventListener('click',run);$('sample').addEventListener('click',demo);demo();
