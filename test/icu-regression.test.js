import test from 'node:test';
import assert from 'node:assert/strict';
import { auditCatalog, compareReports, toSarif, auditIcu } from '../src/index.js';
const audit=(a,b)=>auditCatalog({a},{a:b});
test('nested plural and select with variables',()=>{
 const a='{n, plural, one {{g, select, yes {{name} has # item} other {# item}}} other {# items}}';
 const b='{n, plural, one {{g, select, yes {{name} دارای # کالا} other {# کالا}}} other {# کالا}}';
 assert.equal(audit(a,b).errors,0);
 assert.ok(audit(a,b.replace('{name}','کاربر')).errors>0);
});
test('ICU invalid syntax and absent other detected',()=>{
 assert.ok(audit('{n, plural, other {# items}}','{n, plural, one {# کالا}}').issues.some(i=>i.rule==='icu.syntax'));
});
test('plural exact selectors and select keys preserved',()=>{
 assert.ok(audit('{n, plural, =0 {None} other {#}}','{n, plural, other {#}}').issues.some(i=>i.rule==='icu.selectors'));
 assert.ok(audit('{g, select, yes {Yes} other {No}}','{g, select, no {خیر} other {بله}}').errors);
});
test('new Persian category can use source fallback',()=>{
 assert.equal(audit('{n, plural, other {# items}}','{n, plural, one {# کالا} other {# کالا}}').errors,0);
});
test('formatter style, pound and tag nesting',()=>{
 assert.ok(audit('{n, number, percent}','{n, number}').errors);
 assert.ok(audit('{n, plural, other {# items}}','{n, plural, other {کالا}}').errors);
 assert.ok(auditIcu('<b>{name}</b>','<b>سلام</b> {name}').length);
});
test('regression detects new issues and resolutions',()=>{
 const old=auditCatalog({a:'Hi {n}',b:'Hi'},{a:'سلام'});
 const now=auditCatalog({a:'Hi {n}',b:'Hi'},{a:'سلام',b:'Hi'});
 const r=compareReports(old,now);
 assert.equal(r.resolved.length,1);assert.equal(r.persisting.length,1);assert.equal(r.introduced.length,1);assert.equal(r.passed,true);
 assert.equal(compareReports(now,old).passed,false);
});
test('SARIF retains rule IDs and logical key without invented line',()=>{
 const r=toSarif(audit('Hi {n}','سلام'),{artifact:'locale/fa IR.json'});
 assert.equal(r.version,'2.1.0');const item=r.runs[0].results[0];
 assert.equal(item.locations[0].physicalLocation.artifactLocation.uri,'locale/fa%20IR.json');
 assert.equal(item.locations[0].physicalLocation.region,undefined);
 assert.throws(()=>toSarif(audit('a','ب'),{artifact:'../bad'}));
});
test('invalid baseline fails closed',()=>assert.throws(()=>compareReports({},audit('a','ب'))));
