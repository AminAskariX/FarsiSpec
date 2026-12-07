import test from 'node:test';
import assert from 'node:assert/strict';
import {auditMarkup,auditCatalog,inspectAccessibility,inspectMixedDirection} from '../src/index.js';
test('HTML markup preserves link targets and permits translated text attributes',()=>{
 const a='<a href="/help" title="Help"><b>Read</b></a>',b='<a title="راهنما" href="/help"><b>بخوانید</b></a>';
 assert.deepEqual(auditMarkup(a,b),[]);
 assert.ok(auditMarkup(a,b.replace('/help','/wrong')).some(i=>i.rule==='template.markup'));
});
test('HTML detects event attributes, missing tags and empty accessible text attributes',()=>{
 assert.ok(auditMarkup('<b>Hi</b>','<b onclick="x()">سلام</b>').length);
 assert.ok(auditMarkup('<b>Hi</b>','<b>سلام').some(i=>i.rule==='markup.syntax'));
 assert.ok(auditMarkup('<img alt="Photo" src="/p">','<img alt="" src="/p">').length);
});
test('markup audit is opt-in by exact key',()=>{
 const a={a:'<b>Hi</b>',b:'<b>Hi</b>'},b={a:'سلام',b:'سلام'};
 assert.equal(auditCatalog(a,b).errors,0);
 assert.equal(auditCatalog(a,b,{htmlPaths:['/a']}).errors,1);
 assert.throws(()=>auditCatalog(a,b,{htmlPaths:'a'}));
});
test('mixed-direction checks do not silently skip missing or ambiguous selectors',async()=>{
 const p={evaluate:async()=>[{count:0},{count:2},{count:1,direction:'rtl',isolated:false,language:'fa'}]};
 const r=await inspectMixedDirection(p,[{selector:'#a',direction:'ltr'},{selector:'.b',direction:'ltr'},{selector:'#c',direction:'ltr',isolated:true,language:'en'}]);
 assert.equal(r.issues.length,5);assert.equal(r.checked,3);
});
test('accessibility distinguishes violations and manual review',async()=>{
 const p={addScriptTag:async()=>{},evaluate:async()=>({violations:[{id:'label',help:'Label',nodes:[{target:['#a']}]}],incomplete:[{id:'contrast',help:'Review',nodes:1}],passes:5,inapplicable:2})};
 const r=await inspectAccessibility(p);
 assert.deepEqual(r.issues.map(i=>i.severity),['error','warning']);
 assert.equal(r.summary.manualReviewRules,1);
 await assert.rejects(inspectAccessibility(p,{tags:[]}));
});
