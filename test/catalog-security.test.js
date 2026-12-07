import test from 'node:test';
import assert from 'node:assert/strict';
import {auditCatalog,comparePng,validateSuite} from '../src/index.js';
import pngjs from 'pngjs';
test('public catalog API rejects cycles, getters, exotic data and unsafe keys',()=>{
 const a={};a.self=a;assert.throws(()=>auditCatalog(a,{}));
 let accessed=false;const getter={get key(){accessed=true;return 'x';}};
 assert.throws(()=>auditCatalog(getter,{}));assert.equal(accessed,false);
 assert.throws(()=>auditCatalog({x:new Date()},{}));
 assert.throws(()=>auditCatalog(JSON.parse('{"__proto__":"bad"}'),{}));
 assert.throws(()=>auditCatalog({x:Infinity},{}));
 assert.throws(()=>auditCatalog([,'x'],[]));
 let d={};for(let i=0;i<110;i++)d={x:d};assert.throws(()=>auditCatalog(d,{}));
});
test('PNG header validation and typed-array API',()=>{
 const p=new pngjs.PNG({width:1,height:1});const bytes=pngjs.PNG.sync.write(p);
 assert.equal(comparePng(new Uint8Array(bytes),bytes).passed,true);
 const wrong=Buffer.from(bytes);wrong.write('IDAT',12);assert.throws(()=>comparePng(wrong,bytes));
});
test('setup must stay at the configured origin',()=>{
 const route={id:'dashboard',path:'/dashboard',ready:'main',setup:{path:'//evil.test',ready:'form',scenario:{id:'login',steps:[{action:'click',selector:'button'}]}}};
 assert.throws(()=>validateSuite({baseUrl:'http://127.0.0.1:8000',routes:[route]}));
});
