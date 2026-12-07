import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import pngjs from 'pngjs';
import {startStudio} from '../src/studio-server.js';
const {PNG}=pngjs;
const shot=color=>{const p=new PNG({width:8,height:8});for(let i=0;i<p.data.length;i+=4){p.data[i]=color;p.data[i+3]=255;}return PNG.sync.write(p);};
const studio=await startStudio({port:0}),browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:360,height:800}});
 await page.goto(studio.url);
 const r={schemaVersion:1,passed:true,errors:0,warnings:0,issues:[],suite:{planned:1,completed:1,runs:[{id:'home',engine:'chromium',viewport:'mobile',route:'home',visual:'passed',changedPercent:0}]}};
 await page.locator('#import-report').setInputFiles({name:'suite.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(r))});
 await page.locator('#import').click();await page.locator('#suite-panel').waitFor();
 assert.equal(await page.locator('#suite-runs .issue').count(),1);
 await page.locator('#before').setInputFiles({name:'before.png',mimeType:'image/png',buffer:shot(0)});
 await page.locator('#after').setInputFiles({name:'after.png',mimeType:'image/png',buffer:shot(255)});
 await page.locator('#visual-run').click();await page.locator('#visual-images img').last().waitFor();
 assert.equal(await page.locator('#visual-images img').count(),3);
 assert.match(await page.locator('#visual-status').textContent(),/100\.000% · FAIL/);
 await page.locator('#lang').click();assert.equal(await page.locator('html').getAttribute('dir'),'rtl');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 console.log('PASS: imported browser suite, actual PNG comparison, RTL layout');
}finally{await browser.close();await studio.close();}
