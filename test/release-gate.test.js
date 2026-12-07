import test from 'node:test';
import assert from 'node:assert/strict';
import {required,selectReleaseRuns} from '../scripts/release-gate-lib.mjs';
const sha='a'.repeat(40);
const runs=()=>required.map((name,i)=>({name,id:i+1,event:'push',head_sha:sha,head_branch:'main',status:'completed',conclusion:'success'}));
test('release gate accepts all required checks only on exact main commit',()=>{
 const r=selectReleaseRuns(runs(),sha);assert.equal(Object.keys(r.checks).length,required.length);assert.ok(r.releaseRun>0);
 assert.throws(()=>selectReleaseRuns(runs().slice(1),sha));
 assert.throws(()=>selectReleaseRuns(runs(),'b'.repeat(40)));
});
test('release gate rejects latest unsuccessful run and non-main or PR substitutes',()=>{
 const r=runs();assert.throws(()=>selectReleaseRuns([...r,{...r[0],id:99,status:'in_progress',conclusion:null}],sha));
 assert.throws(()=>selectReleaseRuns(r.map(x=>({...x,head_branch:'feature'})),sha));
 assert.throws(()=>selectReleaseRuns(r.map(x=>({...x,event:'pull_request'})),sha));
});
