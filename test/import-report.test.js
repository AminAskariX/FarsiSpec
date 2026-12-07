import test from 'node:test';
import assert from 'node:assert/strict';
import {importReport,report} from '../src/index.js';
test('report imports validate totals and preserve evidence',()=>{
 const r=report([{rule:'x',severity:'error',path:'/a',message:'bad'}]);
 assert.equal(importReport(r),r);assert.throws(()=>importReport({...r,errors:0}));
 assert.throws(()=>importReport({...r,suppressed:[null]}));
 assert.throws(()=>importReport({...r,suite:{planned:1,completed:2,runs:[]}}));
});

test('rejects inconsistent coverage, malformed branches and partial page reports',()=>{
 const r=report([]);
 const coverage={kind:'catalog',total:1,excluded:0,missing:0,wrongType:0,empty:0,checked:1,withErrors:0,withWarnings:0,clean:1,eligible:1,coveragePercent:100,cleanPercent:100};
 assert.equal(importReport({...r,coverage}).coverage.clean,1);
 assert.throws(()=>importReport({...r,coverage:{...coverage,checked:0}}));
 assert.throws(()=>importReport({...r,coverage:{...coverage,coveragePercent:200}}));
 assert.throws(()=>importReport({...r,coverage:{kind:'runtime',planned:2,executed:1,unexecuted:0,failedExecuted:0,passedExecuted:1,coveragePercent:50}}));
 assert.throws(()=>importReport({kind:'farsispec-audit-page',schemaVersion:1,diagnostics:[]}));
 assert.throws(()=>importReport(report([{rule:'x',severity:'warning',path:'',message:'bad',branch:{}}])));
});
