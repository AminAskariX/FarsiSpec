import {execFileSync} from 'node:child_process';
import {selectReleaseRuns} from './release-gate-lib.mjs';
const repo=process.env.GITHUB_REPOSITORY,sha=process.env.GITHUB_SHA;
if(!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo??'')||!/^[a-f0-9]{40}$/.test(sha??''))throw Error('Invalid release context');
const r=JSON.parse(execFileSync('gh',['api','repos/'+repo+'/actions/runs?head_sha='+sha+'&per_page=100'],{encoding:'utf8'}));
console.log(JSON.stringify(selectReleaseRuns(r.workflow_runs,sha)));
