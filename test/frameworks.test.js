import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {auditCatalog,parseCatalog,detectFormat} from '../src/index.js';
for(const [name,source,target] of [['Laravel','laravel/en/shop.php','laravel/fa/shop.php'],['WordPress','wordpress/messages.pot','wordpress/fa.po'],['Vue','vue/en.json','vue/fa.json'],['React','react/en.json','react/fa.json']]){
 test(name+' sample catalog pair passes and missing key fails',async()=>{
  const read=async(p,role)=>parseCatalog(await readFile(new URL('../examples/frameworks/'+p,import.meta.url),'utf8'),detectFormat(p),{role});
  const a=await read(source,'source'),b=await read(target,'target');
  assert.equal(auditCatalog(a,b).errors,0);
  assert.ok(auditCatalog(a,{}).errors>0);
 });
}
