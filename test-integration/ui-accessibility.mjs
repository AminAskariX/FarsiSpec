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
const rules=['label','button-name','document-title','html-has-lang','html-lang-valid','image-alt','link-name','color-contrast','aria-valid-attr','aria-valid-attr-value','landmark-one-main'];
try{
 const context=await browser.newContext({bypassCSP:true,viewport:{width:360,height:800}});
 const page=await context.newPage();
 async function skip(id){
  await page.keyboard.press('Tab');assert.equal(await page.locator('.skip').evaluate(el=>el===document.activeElement),true);
  await page.keyboard.press('Enter');assert.equal(await page.locator(id).evaluate(el=>el===document.activeElement),true);
 }
 async function scan(label){
  await page.addScriptTag({content:axe.source});
  const result=await page.evaluate(async rules=>{const r=await axe.run(document,{runOnly:{type:'rule',values:rules}});return {violations:r.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)})),incomplete:r.incomplete.map(v=>v.id)};},rules);
  console.log(label+' '+JSON.stringify(result));assert.deepEqual(result.violations,[],label);
 }
 await page.goto(studio.url);await skip('#main');await scan('Studio EN light');
 await page.locator('#demo').press('Enter');await page.locator('.issue').first().waitFor();
 await scan('Studio EN report');
 await page.locator('#lang').click();await scan('Studio FA report');
 await page.locator('#theme').click();await page.locator('#theme').click();await scan('Studio FA dark');
 await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');await skip('#content');await scan('Portal EN');
 await page.locator('#fixed').press('Enter');assert.equal(await page.locator('#fixed').getAttribute('aria-pressed'),'true');
 await page.goto('http://127.0.0.1:'+server.address().port+'/fa.html');await scan('Portal FA');
 await page.locator('#theme').click();await page.locator('#theme').click();await scan('Portal FA dark');
 console.log('PASS: selected automated accessibility rules in both UI languages');
}finally{await browser.close();await studio.close();await new Promise(r=>server.close(r));}
