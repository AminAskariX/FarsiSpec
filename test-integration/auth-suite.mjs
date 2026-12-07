import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdtemp,rm,readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import * as playwright from 'playwright';
import {runBrowserSuite} from '../src/index.js';
const html=body=>'<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><title>آزمون ورود</title>'+body+'</html>';
const app=createServer((req,res)=>{
 res.setHeader('content-type','text/html; charset=utf-8');
 if(req.url==='/login'&&req.method==='POST'){
  let data='';req.on('data',x=>data+=x);req.on('end',()=>{if(new URLSearchParams(data).get('code')==='12345'){res.writeHead(303,{'set-cookie':'fs-demo=1; HttpOnly; SameSite=Strict; Path=/','location':'/dashboard'});res.end();}else{res.statusCode=401;res.end(html('<main>خطا</main>'));}});return;
 }
 if(req.url==='/dashboard'&&req.headers.cookie?.includes('fs-demo=1')){res.end(html('<main id="account">حساب آزمایشی</main>'));return;}
 res.end(html('<form method="post" action="/login"><label for="code">کد آزمایشی</label><input id="code" name="code" dir="ltr"><button>ورود</button></form>'));
});
await new Promise(r=>app.listen(0,'127.0.0.1',r));
const dir=await mkdtemp(join(tmpdir(),'fs-auth-suite-'));
try{
 const config={baseUrl:'http://127.0.0.1:'+app.address().port,viewports:[{id:'mobile',width:360,height:800}],routes:[{id:'dashboard',path:'/dashboard',ready:'#account',setup:{path:'/login',ready:'form',scenario:{id:'login',steps:[{action:'fill',selector:'#code',value:'12345'},{action:'click',selector:'button'},{action:'expectVisible',selector:'#account'}]}},scenario:{id:'account',steps:[{action:'expectText',selector:'#account',value:'حساب آزمایشی'}]}}]};
 const r=await runBrowserSuite(playwright,config,{output:join(dir,'ok'),sameOriginOnly:true});
 assert.equal(r.errors,0);assert.equal(r.suite.completed,1);assert.equal(r.suite.runs[0].setup.executed,3);
 config.routes[0].setup.scenario.steps[0].value='wrong-test-code';
 const bad=await runBrowserSuite(playwright,config,{output:join(dir,'bad'),sameOriginOnly:true});
 assert.equal(bad.suite.completed,0);assert.equal(bad.errors,1);assert.ok(!JSON.stringify(bad).includes('wrong-test-code'));assert.deepEqual(await readdir(join(dir,'bad')),[]);
 console.log('PASS: test-only login setup, same-context cookie, protected route and redacted setup failure');
}finally{await new Promise(r=>app.close(r));await rm(dir,{recursive:true,force:true});}
