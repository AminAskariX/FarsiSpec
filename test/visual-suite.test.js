import test from 'node:test';
import assert from 'node:assert/strict';
import pngjs from 'pngjs';
import {comparePng,validateSuite} from '../src/index.js';
const {PNG}=pngjs;
function image(width,height,color){const p=new PNG({width,height});for(let i=0;i<p.data.length;i+=4){p.data[i]=color;p.data[i+3]=255;}return PNG.sync.write(p);}
test('visual diff, tolerance, size mismatch and invalid input',()=>{
 const a=image(2,2,0),b=image(2,2,20);
 assert.equal(comparePng(a,a).changedPercent,0);
 assert.equal(comparePng(a,b).changedPercent,100);
 assert.equal(comparePng(a,b,{channelTolerance:20}).passed,true);
 assert.equal(comparePng(a,image(3,2,0)).dimensionMismatch,true);
 assert.throws(()=>comparePng(Buffer.from('bad'),b));
});
test('suite validates same-origin routes, bounded matrices and ready selectors',()=>{
 const c={baseUrl:'http://127.0.0.1:8000',routes:[{id:'home',path:'/',ready:'main',visual:{}}]};
 assert.equal(validateSuite(c).engines.length,1);
 assert.throws(()=>validateSuite({...c,environmentLabel:'x'.repeat(161)}));
 assert.throws(()=>validateSuite({...c,routes:[{id:'bad',path:'//evil.test',ready:'main'}]}));
 assert.throws(()=>validateSuite({...c,routes:[{id:'../bad',path:'/',ready:'main'}]}));
 assert.throws(()=>validateSuite({...c,routes:[{id:'x',path:'/'}]}));
 assert.throws(()=>validateSuite({...c,viewports:[{id:'v',width:9999,height:900}]}));
});
