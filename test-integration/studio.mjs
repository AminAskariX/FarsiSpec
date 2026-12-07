import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {startStudio} from '../src/studio-server.js';
const studio=await startStudio({port:0}),browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:360,height:800}});
 await page.goto(studio.url);
 await page.locator('#save').check();
 await page.locator('#demo').click();
 await page.getByRole('status').filter({hasText:'Saved locally'}).waitFor();
 assert.ok(await page.locator('.issue').count()>0);
 await page.locator('#query').fill('no-such-rule');assert.equal(await page.locator('.issue').count(),0);
 await page.locator('#query').fill('');
 await page.locator('#lang').click();assert.equal(await page.locator('html').getAttribute('dir'),'rtl');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await page.reload();assert.equal(await page.locator('#history option').count(),2);
 await page.locator('#history').selectOption({index:1});await page.locator('#open').click();
 assert.ok(await page.locator('.issue').count()>0);
 await page.locator('#compare').click();await page.locator('#delta-panel').waitFor();
 assert.equal(await page.locator('#delta .metric strong').first().textContent(),'0');
 const dl=page.waitForEvent('download');await page.locator('#html').click();assert.equal((await dl).suggestedFilename(),'farsispec.en.html');
 await page.locator('#save').uncheck();
 await page.locator('#source').setInputFiles({name:'en.json',mimeType:'application/json',buffer:Buffer.from('{"x":"Hi {n}"}')});
 await page.locator('#target').setInputFiles({name:'fa.json',mimeType:'application/json',buffer:Buffer.from('{"x":"سلام {n}"}')});
 await page.locator('#run').click();await page.getByRole('status').filter({hasText:'Audit complete'}).waitFor();
 assert.equal(await page.locator('.issue').count(),0);
 await page.locator('#theme').click();await page.locator('#theme').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 console.log('PASS: Studio real audit, filtering, local history, comparison, RTL and export');
}finally{await browser.close();await studio.close();}
