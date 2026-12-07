import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const repo=process.env.GITHUB_REPOSITORY,sha=process.env.GITHUB_SHA;
if(!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo??'')||!/^[a-f0-9]{40}$/.test(sha??''))throw Error('Invalid release context');
const r=JSON.parse(execFileSync('gh',['api','repos/'+repo+'/actions/runs?head_sha='+sha+'&per_page=100'],{encoding:'utf8'}));
const required=['FarsiSpec CI','Browser integration','Multi-browser visual integration','Action integration','Documentation and package checks','Release readiness','Real project catalog acceptance','Independent calendar validation','Real catalog runtime rendering','SARIF compatibility'];
const chosen={};
for(const name of required){
 const run=r.workflow_runs.filter(x=>x.name===name&&x.event==='push'&&x.head_sha===sha&&x.head_branch==='main').sort((a,b)=>b.id-a.id)[0];
 assert.ok(run&&run.status==='completed'&&run.conclusion==='success',name+' must succeed on exact main commit');
 chosen[name]=run.id;
}
console.log(JSON.stringify({commit:sha,checks:chosen,releaseRun:chosen['Release readiness']}));
