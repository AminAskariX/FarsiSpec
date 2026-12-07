import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const dir=resolve('dist/docs');
const server=createServer(async(req,res)=>{try{
 const path=resolve(dir,'.'+(req.url==='/'?'/index.html':req.url));
 if(!path.startsWith(dir+sep))throw Error('invalid path');
 const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.svg':'image/svg+xml'};
 const b=await readFile(path);res.setHeader('content-type',types[extname(path)]??'application/octet-stream');res.end(b);
 }catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:360,height:800}});
 await page.goto('http://127.0.0.1:'+server.address().port);
 await page.locator('#demo-issues .issue').first().waitFor();
 assert.equal(await page.locator('#demo-issues .issue').count(),2);
 await page.locator('#fixed').click();assert.equal(await page.locator('#demo-issues .issue').count(),0);
 await page.locator('#search').fill('qwertynotadoc');assert.equal(await page.locator('.guide:visible').count(),0);
 await page.locator('#search').fill('MCP');assert.ok(await page.locator('.guide:visible').count()>0);
 await page.getByRole('link',{name:'فارسی',exact:true}).click();
 assert.equal(await page.locator('html').getAttribute('dir'),'rtl');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await page.locator('a.primary').click();assert.ok(await page.locator('.doc h1').count());
 console.log('PASS: bilingual documentation navigation, search, real sample reports and mobile RTL');
}finally{await browser.close();await new Promise(r=>server.close(r));}
