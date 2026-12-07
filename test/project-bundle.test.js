import test from 'node:test';
import assert from 'node:assert/strict';
import {openProject} from '../src/index.js';
import {validateStudioSuite} from '../src/studio-suite.js';
const project={kind:'farsispec-project',schemaVersion:1,name:'Example',source:{name:'en.json',text:'{"x":"Hello {n}"}'},target:{name:'fa.json',text:'{"x":"سلام"}'},config:{}};
test('project import recomputes findings and never trusts saved results',()=>{
 const r=openProject({...project,report:{errors:0}});assert.equal(r.report.errors,1);assert.deepEqual(r.project,project);
 assert.throws(()=>openProject({...project,source:{name:'../../en.json',text:'{}'}}));
 assert.throws(()=>openProject({...project,config:[]}));
});
test('Studio suite only uses an operator-configured loopback origin and bounded matrix',()=>{
 const suite={baseUrl:'http://127.0.0.1:8000',routes:[{id:'home',path:'/',ready:'main'}]};
 assert.equal(validateStudioSuite(suite).routes.length,1);
 assert.throws(()=>validateStudioSuite({...suite,baseUrl:'https://example.com'}));
 assert.throws(()=>validateStudioSuite({...suite,engines:['chromium','firefox','webkit'],routes:[...suite.routes,{id:'two',path:'/two',ready:'main'}]}));
});
