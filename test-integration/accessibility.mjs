import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {inspectAccessibility,inspectMixedDirection} from '../src/index.js';
const browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:360,height:800}});
 await page.setContent('<!doctype html><html lang="fa" dir="rtl"><head><title>آزمون</title></head><body><main><h1>فرم</h1><label for="name">نام</label><input id="name"><p>شناسه: <bdi id="id" dir="ltr" lang="en">AB-123</bdi></p></main></body></html>');
 const good=await inspectMixedDirection(page,[{selector:'#id',direction:'ltr',isolated:true,language:'en'}]);
 assert.deepEqual(good.issues,[]);
 const a=await inspectAccessibility(page);
 assert.equal(a.issues.filter(i=>i.branch==='label'&&i.severity==='error').length,0);
 await page.locator('label').evaluate(el=>el.remove());
 await page.locator('#id').evaluate(el=>{el.dir='rtl';el.lang='fa';el.style.unicodeBidi='normal';});
 const bad=await inspectMixedDirection(page,[{selector:'#id',direction:'ltr',isolated:true,language:'en'}]);
 assert.equal(bad.issues.length,3);
 const b=await inspectAccessibility(page);
 assert.ok(b.issues.some(i=>i.branch==='label'&&i.severity==='error'));
 console.log('PASS: real accessibility and mixed-direction contracts');
}finally{await browser.close();}
