import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
const home=await mkdtemp(join(tmpdir(),'fs-codex-'));
try{
 const cli=resolve('bin/farsispec.js'),command=process.execPath;
 // Use an isolated home and no model login or API request.
 const env={PATH:process.env.PATH,HOME:home,CODEX_HOME:home,LANG:'C.UTF-8'};
 const run=(...args)=>execFileSync('codex',args,{env,encoding:'utf8',timeout:30000});
 console.log(run('--version').trim());
 run('mcp','add','farsispec','--',command,cli,'mcp');
 const list=JSON.parse(run('mcp','list','--json'));
 assert.ok(list.some(x=>x.name==='farsispec'));
 const config=JSON.parse(run('mcp','get','farsispec','--json'));
 const t=config.transport??config;
 assert.equal(t.command,command);assert.deepEqual(t.args,[cli,'mcp']);
 run('mcp','remove','farsispec');
 assert.ok(!JSON.parse(run('mcp','list','--json')).some(x=>x.name==='farsispec'));
 console.log('PASS: Codex CLI isolated MCP add/list/get/remove configuration');
}finally{await rm(home,{recursive:true,force:true});}
