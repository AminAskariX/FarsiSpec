import test from 'node:test';
import assert from 'node:assert/strict';
import {importReport,report} from '../src/index.js';
test('report imports validate totals and preserve evidence',()=>{
 const r=report([{rule:'x',severity:'error',path:'/a',message:'bad'}]);
 assert.equal(importReport(r),r);assert.throws(()=>importReport({...r,errors:0}));
 assert.throws(()=>importReport({...r,suppressed:[null]}));
 assert.throws(()=>importReport({...r,suite:{planned:1,completed:2,runs:[]}}));
});
