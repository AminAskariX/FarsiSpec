import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {startStudio} from '../src/studio-server.js';
const dir=resolve('dist/docs');
const server=createServer(async(req,res)=>{try{
 const path=resolve(dir,'.'+(req.url==='/'?'/index.html':req.url));
 if(!path.startsWith(dir+sep))throw Error('invalid path');
 const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.svg':'image/svg+xml'};
 const b=await readFile(path);res.setHeader('content-type',types[extname(path)]??'application/octet-stream');res.end(b);
 }catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const studio=await startStudio({port:0}),browser=await chromium.launch();
const rules=['label','button-name','document-title','html-has-lang','html-lang-valid','image-alt','link-name'];
try{
 const context=await browser.newContext({bypassCSP:true,viewport:{width:360,height:800}});
 const page=await context.newPage();
 async function scan(label){
  await page.addScriptTag({content:axe.source});
  const result=await page.evaluate(async rules=>{const r=await axe.run(document,{runOnly:{type:'rule',values:rules}});return {violations:r.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)})),incomplete:r.incomplete.map(v=>v.id)};},rules);
  console.log(label+' '+JSON.stringify(result));assert.deepEqual(result.violations,[],label);
 }
 await page.goto(studio.url);await scan('Studio EN');
 await page.locator('#lang').click();await scan('Studio FA');
 await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');await scan('Portal EN');
 await page.goto('http://127.0.0.1:'+server.address().port+'/fa.html');await scan('Portal FA');
 console.log('PASS: selected automated accessibility rules in both UI languages');
}finally{await browser.close();await studio.close();await new Promise(r=>server.close(r));}
