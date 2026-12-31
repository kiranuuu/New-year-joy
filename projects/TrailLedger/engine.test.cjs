const {test}=require('node:test');const assert=require('node:assert/strict');const T=require('./engine.js');const d=T.parse(T.demo());
test('demo flags five legs, accepts seven, and detects a 90-second stop',()=>{const r=T.analyze(d);assert.equal(r.flags,5);assert.equal(r.accepted,7);assert.equal(r.stops.length,1);assert.equal(r.stops[0].duration,90)});
test('great-circle distance at equator and antimeridian',()=>{assert.ok(Math.abs(T.haversine({lat:0,lon:0},{lat:0,lon:1})-111195)<2);assert.ok(T.haversine({lat:0,lon:179.9},{lat:0,lon:-179.9})<23000)});
test('duplicate timestamp is flagged',()=>assert.ok(T.analyze([d[0],{...d[1],ms:d[0].ms}]).legs[0].reasons.includes('Non-increasing timestamp')));
test('redacted report has no raw coordinates or absolute timestamps',()=>assert.ok(!/(2026-|latitude|"lat"|"lon")/.test(JSON.stringify(T.redact(T.analyze(d))))));
test('threshold changes are reflected',()=>assert.equal(T.analyze(d,{maxAccuracy:200}).flags,3));
