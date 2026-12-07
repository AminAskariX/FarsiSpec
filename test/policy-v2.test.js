import test from 'node:test';
import assert from 'node:assert/strict';
import {auditCatalog,applySuppressions,attachScope,compareReports,policyHash,toHtml} from '../src/index.js';
const entry={id:'brand',rule:'catalog.unchanged',path:'/brand',reason:'Approved product name',expires:'2030-01-01'};
test('reviewed warnings remain visible in suppressed records and raw coverage',()=>{
 const r=auditCatalog({brand:'FarsiSpec'},{brand:'FarsiSpec'},{suppressions:[entry],asOf:'2026-01-01'});
 assert.equal(r.warnings,0);assert.equal(r.suppressed.length,1);assert.equal(r.coverage.withWarnings,1);
 assert.ok(toHtml(r).includes('Approved product name'));
});
test('expired, unused and unsuppressible policies are explicit',()=>{
 const issues=[{rule:'catalog.missing',path:'/brand',severity:'error',message:'Missing'}];
 const r=applySuppressions(issues,[{...entry,rule:'catalog.missing'}],'2026-01-01');
 assert.equal(r.issues.length,2);assert.equal(r.suppressed.length,0);
 assert.equal(applySuppressions([], [entry],'2031-01-01').issues[0].rule,'policy.expired');
 assert.equal(applySuppressions([], [entry],'2026-01-01').issues[0].rule,'policy.unused');
 assert.throws(()=>applySuppressions([], [{...entry,expires:'2026-02-30'}]));
});
test('scoped baselines refuse policy and engine mismatch',()=>{
 const r=auditCatalog({a:'Hi'},{a:'سلام'});
 const a=attachScope(r,{source:'en.json',target:'fa.json',config:{digits:'any',consistency:true}});
 const b=attachScope(r,{source:'en.json',target:'fa.json',config:{consistency:true,digits:'any'}});
 assert.equal(compareReports(a,b).passed,true);
 assert.throws(()=>compareReports(a,{...b,scope:{...b.scope,engine:'0.8.0'}}));
 assert.throws(()=>compareReports(a,r));
 assert.equal(policyHash({b:2,a:1}),policyHash({a:1,b:2}));
});
