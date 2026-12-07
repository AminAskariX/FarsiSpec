import test from 'node:test';
import assert from 'node:assert/strict';
import {startStudio} from '../src/studio-server.js';
test('Studio serves loopback UI, rejects cross-origin requests, audits and compares',async()=>{
 const studio=await startStudio({port:0});
 try{
  const page=await fetch(studio.url);assert.equal(page.status,200);assert.ok(page.headers.get('content-security-policy').includes("frame-ancestors 'none'"));
  const token=(await page.text()).match(/name="farsispec-token" content="([a-f0-9]+)"/)[1];
  const body={source:{name:'en.json',text:'{"x":"Hello {n}"}'},target:{name:'fa.json',text:'{"x":"سلام"}'}};
  const request=(action,payload,origin=studio.url)=>fetch(studio.url+'/api/'+action,{method:'POST',headers:{'content-type':'application/json','x-farsispec-token':token,origin},body:JSON.stringify(payload)});
  assert.equal((await request('audit',body,'https://evil.example')).status,403);
  const r=await request('audit',body);assert.equal(r.status,200);const {result}=await r.json();assert.equal(result.errors,1);assert.ok(result.scope.policyHash);
  const fixed=await (await request('audit',{...body,target:{name:'fa.json',text:'{"x":"سلام {n}"}'}})).json();
  const diff=await (await request('compare',{previous:result,current:fixed.result})).json();assert.equal(diff.result.resolved.length,1);
  assert.equal((await request('compare',{previous:result,current:{...fixed.result,scope:{...fixed.result.scope,target:'other.json'}}})).status,400);
  const html=await (await request('html',{report:result,language:'fa'})).json();assert.match(html.result,/lang="fa"/);
 }finally{await studio.close();}
});
