import {execFileSync} from 'node:child_process';
import {mkdtemp,rm,writeFile,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
const dir=await mkdtemp(join(tmpdir(),'farsispec-pack-'));
try{
 const npm=process.platform==='win32'?'npm.cmd':'npm';
 const tarball=process.argv[2]?resolve(process.argv[2]):join(dir,JSON.parse(execFileSync(npm,['pack','--json','--pack-destination',dir],{encoding:'utf8'}))[0].filename);
 await writeFile(join(dir,'package.json'),'{"name":"farsispec-smoke","version":"1.0.0","private":true}');
 execFileSync(npm,['install','--ignore-scripts','--no-audit','--no-fund',tarball],{cwd:dir,stdio:'inherit'});
 const audit=JSON.parse(execFileSync(npm,['audit','--omit=dev','--json'],{cwd:dir,encoding:'utf8'}));
 assert.ok(audit.metadata?.vulnerabilities);assert.equal(audit.metadata.vulnerabilities.total,0,'Installed consumer dependency audit');
 console.log('PASS: installed consumer dependency audit, zero reported production advisories');
 const base=join(dir,'node_modules','farsispec'),cli=join(base,'bin','farsispec.js');
 const run=args=>execFileSync(process.execPath,[cli,...args],{cwd:dir,encoding:'utf8'});
 assert.match(run(['--help']),/farsispec mcp/);
 assert.equal(JSON.parse(run(['calendar','--json'])).errors,0);
 assert.equal(JSON.parse(run(['check','--source',join(base,'examples/frameworks/vue/en.json'),'--target',join(base,'examples/frameworks/vue/fa.json'),'--json'])).errors,0);
 assert.ok((await readFile(join(base,'studio','index.html'),'utf8')).includes('FarsiSpec'));
 assert.ok((await readFile(join(base,'src','mcp.js'),'utf8')).includes('McpServer'));
 const {startStudio}=await import(pathToFileURL(join(base,'src','studio-server.js')).href);
 const studio=await startStudio({port:0});
 try{
  const response=await fetch(studio.url);assert.equal(response.status,200);
  const html=await response.text(),token=html.match(/name="farsispec-token" content="([a-f0-9]+)"/)?.[1];assert.ok(token);
  assert.equal((await fetch(studio.url+'/app.js')).status,200);
  const audit=await fetch(studio.url+'/api/audit',{method:'POST',headers:{origin:studio.url,'content-type':'application/json','x-farsispec-token':token},body:JSON.stringify({source:{name:'en.json',text:'{"x":"Hello {n}"}'},target:{name:'fa.json',text:'{"x":"سلام"}'}})});
  assert.equal(audit.status,200);assert.equal((await audit.json()).result.errors,1);
 }finally{await studio.close();}
 const clientScript=join(dir,'mcp-smoke.mjs');
 await writeFile(clientScript,"import {Client} from '@modelcontextprotocol/sdk/client/index.js';\nimport {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js';\nimport assert from 'node:assert/strict';\nconst client=new Client({name:'package-smoke',version:'1.0.0'});\nawait client.connect(new StdioClientTransport({command:process.execPath,args:[process.argv[2],'mcp']}));\ntry{const tools=await client.listTools();assert.ok(tools.tools.some(t=>t.name==='audit_catalog'));const r=await client.callTool({name:'audit_catalog',arguments:{source:{name:'en.json',text:'{\"x\":\"Hello {n}\"}'},target:{name:'fa.json',text:'{\"x\":\"سلام\"}'}}});assert.equal(r.isError??false,false);assert.equal(JSON.parse(r.content[0].text).errors,1);}finally{await client.close();}\n");
 execFileSync(process.execPath,[clientScript,cli],{cwd:dir,stdio:'inherit',timeout:30000});
 console.log('PASS: installed npm tarball, CLI calendar/catalog, real Studio audit and MCP protocol call');
}finally{await rm(dir,{recursive:true,force:true});}
