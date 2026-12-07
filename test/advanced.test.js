import test from 'node:test';
import assert from 'node:assert/strict';
import { auditCatalog, inspectContracts, referenceAdapter, inspectPage, explainIssues, listRules } from '../src/index.js';
test('reference adapter satisfies all sixteen fixtures',async()=>{
 const r=await inspectContracts(referenceAdapter); assert.equal(r.planned,16); assert.equal(r.executed.length,16); assert.deepEqual(r.issues,[]);
});
test('bad adapter is not silently accepted',async()=>{
 const r=await inspectContracts({normalizeDigits: x=>x},['normalizeDigits']); assert.equal(r.issues.length,4);
 assert.equal(r.issues[0].expected,'1234567890');
});
test('missing adapters and unknown scope are explicit',async()=>{
 assert.equal((await inspectContracts({},['rialToToman'])).issues.length,3);
 await assert.rejects(inspectContracts({},['unknown']));
});
test('runtime exception and wrong result types fail',async()=>{
 const r=await inspectContracts({rialToToman: x=>{if(x==='15')throw Error('bad');return 12345;}},['rialToToman']);
 assert.equal(r.issues.length,3);
});
test('English guidance covers catalog failures and Persian remediation',()=>{
 const r=explainIssues(auditCatalog({a:'Hi {n}'},{a:'سلام'}).issues);
 assert.match(r[0].guidance.fix,/variable/); assert.ok(r[0].guidance.fixFa); assert.ok(listRules().length>=20);
});
test('browser snapshot failure identifies direction, overflow and missing field',async()=>{
 const page={evaluate:async()=>({root:{direction:'ltr',lang:'en'},viewport:360,pageWidth:400,elements:[null,{direction:'rtl',scroll:200,client:100}]})};
 const r=await inspectPage(page,{elements:[{selector:'#missing'},{selector:'#email',direction:'ltr',noOverflow:true}]});
 assert.equal(r.issues.length,6);
});
test('valid browser snapshot passes',async()=>{
 const page={evaluate:async()=>({root:{direction:'rtl',lang:'fa-IR'},viewport:390,pageWidth:390,elements:[{direction:'ltr',scroll:100,client:100}]})};
 assert.equal((await inspectPage(page,{elements:[{selector:'input',direction:'ltr',noOverflow:true}]})).issues.length,0);
});
test('placeholder syntax and positional printf order matter',()=>{
 assert.equal(auditCatalog({a:'Hi {{name}}'},{a:'سلام {name}'}).errors,1);
 assert.equal(auditCatalog({a:'%s %d'},{a:'%d %s'}).errors,1);
 assert.equal(auditCatalog({a:'%1$s %2$d'},{a:'%2$d %1$s'}).errors,0);
});
