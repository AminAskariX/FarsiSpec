import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {parseCatalog,auditCatalog} from '../src/index.js';
const root='https://raw.githubusercontent.com/AminAskariX/speedtest-tracker/cb31c4a27aa0da5f9c3ca68ad585a5c02783744c/lang/';
const data={en:{},fa:{}};
for(const lang of ['en','fa'])for(const group of ['auth','general']){
 const r=await fetch(root+lang+'/'+group+'.php',{redirect:'error',signal:AbortSignal.timeout(20000)});
 assert.equal(r.status,200);const text=await r.text();assert.ok(text.length<100000);
 // The pinned PHP catalog is parsed as literal data. It is never required/executed.
 data[lang][group]=parseCatalog(text,'php');
}
for(const group of ['auth','general'])assert.equal(auditCatalog(data.en[group],data.fa[group]).errors,0);
const run=JSON.parse(execFileSync('php',['test-integration/laravel-runtime.php',process.argv[2]],{input:JSON.stringify(data),encoding:'utf8',timeout:30000}));
assert.equal(run.checked,Object.keys(data.en.auth).length+Object.keys(data.en.general).length);
assert.equal(run.substitutions.length,4);
for(const [i,n] of [0,1,2,12].entries()){
 assert.equal(run.substitutions[i],data.fa.auth.throttle.replace(':seconds',String(n)));
 assert.ok(!run.substitutions[i].includes(':seconds'));
}
assert.equal(run.fallback,data.en.auth.sign_in);
assert.equal(run.missing,'auth.missing_fixture');
console.log(JSON.stringify({repo:'AminAskariX/speedtest-tracker',commit:'cb31c4a27aa0da5f9c3ca68ad585a5c02783744c',runtime:run.runtime,checked:run.checked,substitutions:4,fallback:1,missing:1}));
