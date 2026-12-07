import test from 'node:test';
import assert from 'node:assert/strict';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js';
import {fileURLToPath} from 'node:url';
test('MCP stdio client discovers read-only tools and receives real diagnostics',async()=>{
 const client=new Client({name:'farsispec-test',version:'1.0.0'});
 const transport=new StdioClientTransport({command:process.execPath,args:[fileURLToPath(new URL('../bin/farsispec.js',import.meta.url)),'mcp']});
 await client.connect(transport);
 try{
  const {tools}=await client.listTools();assert.equal(tools.length,7);assert.ok(tools.every(t=>t.annotations.readOnlyHint));
  const result=await client.callTool({name:'audit_catalog',arguments:{source:{name:'en.json',text:'{"x":"Hello {n}"}'},target:{name:'fa.json',text:'{"x":"سلام"}'}}});
  assert.equal(result.isError??false,false);const r=JSON.parse(result.content[0].text);assert.equal(r.errors,1);assert.equal(r.issues[0].rule,'template.placeholders');assert.ok(r.issues[0].guidance.fixFa);
  const source={name:'en.json',text:JSON.stringify({a:'A {x}',b:'B {x}',c:'C {x}'})},target={name:'fa.json',text:JSON.stringify({a:'الف',b:'ب',c:'ج'})};
  const page=async offset=>JSON.parse((await client.callTool({name:'audit_catalog_page',arguments:{source,target,offset,pageSize:2}})).content[0].text);
  const a=await page(0),b=await page(a.page.nextOffset);assert.equal(a.kind,'farsispec-audit-page');assert.equal(a.summary.errors,3);assert.equal(a.diagnostics.length,2);assert.equal(b.diagnostics.length,1);assert.equal(b.page.nextOffset,null);assert.equal(a.issues,undefined);
  const bad=await client.callTool({name:'explain_rule',arguments:{rule:'not-real'}});assert.equal(bad.isError,true);
  const cal=await client.callTool({name:'calendar_check',arguments:{}});assert.equal(JSON.parse(cal.content[0].text).errors,0);
 }finally{await client.close();}
});
