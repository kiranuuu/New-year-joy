'use strict';
const Q=window.QueueForge,$=id=>document.getElementById(id);
let last=null;
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function render(result,data){
 last=result;
 $('scheduled').textContent=result.scheduled+'/'+result.total;$('priority').textContent=result.priority;$('nodes').textContent=result.nodes.toLocaleString();
 $('status').textContent=result.optimal?'Optimal for the defined constraints and objective':'Search budget reached · best feasible schedule found, optimality not proven';
 const t=el('table'),head=el('thead'),hr=el('tr');hr.append(el('th','Time'));for(const room of data.rooms)hr.append(el('th',room));head.append(hr);t.append(head);
 const body=el('tbody');
 for(const slot of data.slots){const tr=el('tr');tr.append(el('td',slot));for(const room of data.rooms){const td=el('td'),a=result.assignments.find(x=>x.slot===slot&&x.room===room);if(a){td.append(el('strong',a.id+' · '+a.candidate),el('div',a.panel,'small'),el('div','Priority '+a.priority,'small'));}tr.append(td);}body.append(tr);}
 t.append(body);$('table').replaceChildren(t);
 $('unassigned').replaceChildren();
 if(!result.unassigned.length)$('unassigned').append(el('p','All requests are scheduled.','empty'));
 for(const u of result.unassigned){const box=el('article',undefined,'tile');box.append(el('strong',u.id+' · '+u.candidate),el('p','Panel: '+u.panel));for(const o of u.available)box.append(el('p',o.slot+' — '+(o.blockers.length?o.blockers.join('; '):'an open assignment may be possible'),'small'));$('unassigned').append(box);}
 $('export').disabled=false;
}
function solve(){try{$('error').textContent='';const data=JSON.parse($('input').value);render(Q.solve(data),data);}catch(e){$('error').textContent=e.message;last=null;$('export').disabled=true;$('table').replaceChildren();$('unassigned').replaceChildren();$('status').textContent='No valid schedule';['scheduled','priority','nodes'].forEach(id=>$(id).textContent='—');}}
function demo(){$('input').value=JSON.stringify(Q.demo(),null,2);solve();}
function csv(s){let v=String(s);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replaceAll('"','""')+'"';}
$('export').addEventListener('click',()=>{if(!last)return;const keys=['id','candidate','panel','priority','slot','room'];const data=[keys.join(','),...last.assignments.map(a=>keys.map(k=>csv(a[k])).join(','))].join('\n');const u=URL.createObjectURL(new Blob([data],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='queueforge-schedule.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);});
$('solve').addEventListener('click',solve);$('sample').addEventListener('click',demo);demo();
