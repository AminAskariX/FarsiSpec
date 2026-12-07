import assert from 'node:assert/strict';
export const required=Object.freeze(['FarsiSpec CI','Browser integration','Multi-browser visual integration','Action integration','Documentation and package checks','Release readiness','Real project catalog acceptance','Independent calendar validation','Real catalog runtime rendering','SARIF compatibility','MCP client interoperability']);
export function selectReleaseRuns(runs,sha){
 if(!Array.isArray(runs)||!/^[a-f0-9]{40}$/.test(sha??''))throw Error('Invalid release evidence');
 const chosen={};
 for(const name of required){
  const run=runs.filter(x=>x.name===name&&x.event==='push'&&x.head_sha===sha&&x.head_branch==='main').sort((a,b)=>b.id-a.id)[0];
  assert.ok(run&&Number.isSafeInteger(run.id)&&run.status==='completed'&&run.conclusion==='success',name+' must succeed on exact main commit');
  chosen[name]=run.id;
 }
 return {commit:sha,checks:chosen,releaseRun:chosen['Release readiness']};
}
