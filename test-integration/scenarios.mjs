import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {inspectScenario,toHtml,report} from '../src/index.js';
const browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:360,height:800}});
 await page.setContent('<!doctype html><html lang="fa" dir="rtl"><input id="phone" dir="ltr"><input id="name"><button id="submit">ارسال</button></html>');
 await page.locator('#phone').evaluate(el=>el.addEventListener('input',()=>{el.value=el.value.replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-0x6f0));}));
 const steps=[{action:'focus',selector:'#phone'},{action:'fill',selector:'#phone',value:'۰۹۱۲'},{action:'expectValue',selector:'#phone',value:'0912'},{action:'expectDirection',selector:'#phone',value:'ltr'},{action:'tab',selector:'#name'},{action:'tab',selector:'#submit'},{action:'tab',selector:'#name',reverse:true}];
 const good=await inspectScenario(page,{id:'checkout',steps});assert.deepEqual(good.issues,[]);
 const bad=await inspectScenario(page,{id:'bad',steps:[{action:'expectValue',selector:'#phone',value:'912'}]});assert.equal(bad.issues.length,1);
 await page.setContent(toHtml(report(bad.issues),{language:'fa'}));
 assert.equal(await page.locator('.issue').count(),1);
 await page.locator('#query').fill('no-match');assert.equal(await page.locator('.issue:visible').count(),0);
 await page.locator('#query').fill('scenario.assertion');assert.equal(await page.locator('.issue:visible').count(),1);
 await page.locator('#severity').selectOption('warning');assert.equal(await page.locator('.issue:visible').count(),0);
 console.log('PASS: real keyboard, Persian digits, and interactive report');
}finally{await browser.close();}
