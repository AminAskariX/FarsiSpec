import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdtemp,rm,readFile,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import * as playwright from 'playwright';
import {runBrowserSuite} from '../src/index.js';
let changed=false;
const server=createServer((req,res)=>{res.setHeader('content-type','text/html; charset=utf-8');res.end('<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><title>آزمون</title><style>body{margin:0;background:'+(changed?'#ecadad':'#fff')+'}</style><main><h1>آزمون</h1><label for="phone">شماره</label><input id="phone" dir="ltr"></main></html>');});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const dir=await mkdtemp(join(tmpdir(),'farsispec-suite-'));
try{
 const engine=process.env.FS_BROWSER??'chromium';
 const c={baseUrl:'http://127.0.0.1:'+server.address().port,engines:[engine],viewports:[{id:'mobile',width:360,height:800}],routes:[{id:'home',path:'/',ready:'main',visual:{},scenario:{id:'input',steps:[{action:'fill',selector:'#phone',value:'۰۹۱۲'},{action:'expectValue',selector:'#phone',value:'۰۹۱۲'}]}},{id:'help',path:'/help',ready:'main',visual:{}}]};
 const baseline=join(dir,'baseline');
 const rec=await runBrowserSuite(playwright,c,{output:join(dir,'record'),baseline,record:true});
 assert.equal(rec.errors,0);assert.equal(rec.suite.completed,2);
 const mp=join(baseline,'manifest.json'),manifest=JSON.parse(await readFile(mp,'utf8'));assert.equal(manifest.schemaVersion,2);assert.ok(manifest.environment.browsers[engine]);
 const same=await runBrowserSuite(playwright,c,{output:join(dir,'same'),baseline});assert.equal(same.errors,0);
 changed=true;
 const bad=await runBrowserSuite(playwright,c,{output:join(dir,'bad'),baseline});assert.equal(bad.issues.filter(i=>i.rule==='visual.changed').length,2);
 assert.ok((await readFile(join(dir,'bad',engine+'-mobile-home.diff.png'))).length>0);
 await writeFile(mp,JSON.stringify({...manifest,environment:{...manifest.environment,browsers:{[engine]:'wrong-version'}}}));
 const incompatible=await runBrowserSuite(playwright,c,{output:join(dir,'incompatible'),baseline});assert.equal(incompatible.suite.completed,0);assert.equal(incompatible.issues[0].rule,'visual.environment');
 await writeFile(mp,JSON.stringify({...manifest,schemaVersion:1}));await assert.rejects(runBrowserSuite(playwright,c,{output:join(dir,'old-baseline'),baseline}),/re-recorded/);
 console.log('PASS: '+engine+' multi-route visual recording, comparison, and regression');
}finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true});}
