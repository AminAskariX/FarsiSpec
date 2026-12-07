import test from 'node:test';
import assert from 'node:assert/strict';
import {policyHash,applySuppressions,explainRule} from '../src/index.js';
test('policy hash rejects cycles, deep structures, non-JSON values and inherited rule names',()=>{
 const a={};a.self=a;assert.throws(()=>policyHash(a));
 assert.throws(()=>policyHash({a:Infinity}));assert.throws(()=>policyHash({a:undefined}));
 let d={};for(let i=0;i<110;i++)d={x:d};assert.throws(()=>policyHash(d));
 assert.equal(explainRule('__proto__'),null);assert.equal(explainRule('constructor'),null);
});
test('large reviewed suppression set retains exact semantics',()=>{
 const entries=Array.from({length:4000},(_,i)=>({id:'s'+i,rule:'catalog.unchanged',path:'/k'+i,reason:'Approved name',expires:'2030-01-01'}));
 const issues=entries.map(e=>({rule:e.rule,path:e.path,severity:'warning',message:'unchanged'}));
 const r=applySuppressions(issues,entries,'2026-01-01');
 assert.equal(r.suppressed.length,4000);assert.equal(r.issues.length,0);
});
