import test from 'node:test';
import assert from 'node:assert/strict';
import {auditCatalog,toHtml,runtimeCoverage} from '../src/index.js';
test('coverage distinguishes missing, empty, wrong type, excluded and clean',()=>{
 const r=auditCatalog({a:'A',b:'B',c:'C',d:'D',e:'E',f:'Hi {n}'},{b:'',c:3,d:'D',e:'سلام',f:'سلام'},{ignorePaths:['/d']});
 assert.deepEqual(r.coverage,{kind:'catalog',total:6,excluded:1,missing:1,wrongType:1,empty:1,checked:2,withErrors:1,withWarnings:0,clean:1,eligible:5,coveragePercent:40,cleanPercent:50});
 assert.equal(r.passed,false);
});
test('all excluded and empty catalogs never claim 100 percent',()=>{
 assert.equal(auditCatalog({x:'Hi'},{x:'سلام'},{ignorePaths:['/x']}).coverage.coveragePercent,null);
 assert.equal(auditCatalog({},{}).coverage.cleanPercent,null);
});
test('HTML is standalone, bilingual and escapes untrusted payloads',()=>{
 const r={schemaVersion:1,issues:[{severity:'error',rule:'catalog.missing',path:'/<script>alert(1)</script>',message:'<img src=x onerror=alert(1)>',actual:'\u202e<script>'}]};
 const h=toHtml(r,{language:'fa'});
 assert.match(h,/<html lang="fa" dir="rtl">/);
 assert.ok(h.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
 assert.ok(!h.includes('<img src=x'));
 assert.ok(h.includes('\\u202E'));
 assert.ok(h.includes('Content-Security-Policy'));
 assert.throws(()=>toHtml({}));
});
test('runtime coverage does not count unexecuted fixtures as passed',()=>{
 assert.deepEqual(runtimeCoverage(3,['a','b'],[{severity:'error',path:'b'}]),{kind:'runtime',planned:3,executed:2,unexecuted:1,failedExecuted:1,passedExecuted:1,coveragePercent:66.67});
});

test('HTML includes physical locations and scope without mixing active and suppressed diagnostics',()=>{
 const r=auditCatalog({a:'Hi {n}'},{a:'سلام'});
 r.issues[0].location={line:2,column:3};r.scope={source:'en.json',target:'fa.json',policyHash:'abc',engine:'test'};
 r.suppressed=[{issue:{rule:'catalog.unchanged',path:'/b'},suppression:{reason:'Approved name',expires:'2030-01-01'}}];
 const h=toHtml(r);assert.match(h,/L2:3/);assert.match(h,/en\.json → fa\.json/);
 assert.ok(h.includes('querySelectorAll("#issues .issue")'));assert.ok(h.includes('Approved name'));
});
