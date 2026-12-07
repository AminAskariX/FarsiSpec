import test from 'node:test';
import assert from 'node:assert/strict';
import {githubAnnotations} from '../src/index.js';
test('annotations escape workflow command injection, prioritize errors and cap output',()=>{
 const r={issues:[{severity:'warning',rule:'w',path:'/a',message:'warn'},{severity:'error',rule:'e,:',path:'/b\n::notice::evil',message:'bad%'}]};
 const a=githubAnnotations(r,'lang/fa.json',{limit:1});
 assert.equal(a.length,1);assert.match(a[0],/^::error file=lang\/fa.json,title=e%2C%3A::bad%25/);assert.ok(!a[0].includes('\n'));assert.ok(a[0].includes('%0A'));assert.ok(!a[0].includes('line='));
});
