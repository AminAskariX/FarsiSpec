import {execFileSync} from 'node:child_process';
import {mkdtemp,rm,writeFile,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
const dir=await mkdtemp(join(tmpdir(),'farsispec-pack-'));
try{
 const npm=process.platform==='win32'?'npm.cmd':'npm';
 const packed=JSON.parse(execFileSync(npm,['pack','--json','--pack-destination',dir],{encoding:'utf8'}))[0];
 await writeFile(join(dir,'package.json'),'{"name":"farsispec-smoke","version":"1.0.0","private":true}');
 execFileSync(npm,['install','--ignore-scripts','--no-audit','--no-fund',join(dir,packed.filename)],{cwd:dir,stdio:'inherit'});
 const base=join(dir,'node_modules','farsispec'),cli=join(base,'bin','farsispec.js');
 const run=args=>execFileSync(process.execPath,[cli,...args],{cwd:dir,encoding:'utf8'});
 assert.match(run(['--help']),/farsispec mcp/);
 assert.equal(JSON.parse(run(['calendar','--json'])).errors,0);
 assert.equal(JSON.parse(run(['check','--source',join(base,'examples/frameworks/vue/en.json'),'--target',join(base,'examples/frameworks/vue/fa.json'),'--json'])).errors,0);
 assert.ok((await readFile(join(base,'studio','index.html'),'utf8')).includes('FarsiSpec'));
 assert.ok((await readFile(join(base,'src','mcp.js'),'utf8')).includes('McpServer'));
 console.log('PASS: installed npm tarball, CLI calendar/catalog, Studio and MCP entry files');
}finally{await rm(dir,{recursive:true,force:true});}
