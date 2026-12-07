import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {chromium} from 'playwright';
import {startStudio} from '../src/studio-server.js';
const app=createServer((req,res)=>{res.setHeader('content-type','text/html; charset=utf-8');res.end('<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><title>آزمون</title><main><h1>آزمون</h1></main></html>');});
await new Promise(r=>app.listen(0,'127.0.0.1',r));
const studio=await startStudio({port:0,suite:{baseUrl:'http://127.0.0.1:'+app.address().port,viewports:[{id:'mobile',width:360,height:800}],routes:[{id:'home',path:'/',ready:'main'}]}}),browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:360,height:800}});
 await page.goto(studio.url);
 const project={kind:'farsispec-project',schemaVersion:1,name:'Test bundle',source:{name:'en.json',text:'{"x":"Hello {n}"}'},target:{name:'fa.json',text:'{"x":"سلام"}'},config:{}};
 await page.locator('#project-file').setInputFiles({name:'project.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project))});
 await page.locator('#project-import').click();await page.locator('.issue').first().waitFor();
 assert.equal(await page.locator('#project').inputValue(),'Test bundle');
 const dl=page.waitForEvent('download');await page.locator('#project-export').click();assert.equal((await dl).suggestedFilename(),'farsispec-project.json');
 await page.locator('#suite-run').click();await page.locator('#suite-panel').waitFor();
 assert.equal(await page.locator('#suite-runs .issue').count(),1);
 assert.equal(await page.locator('#suite-metrics .metric strong').last().textContent(),'1');
 assert.equal(await page.locator('#project-export').isDisabled(),true);
 console.log('PASS: portable project re-audit, export, trusted local browser suite');
}finally{await browser.close();await studio.close();await new Promise(r=>app.close(r));}
