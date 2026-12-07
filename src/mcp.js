import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js';
import {StdioServerTransport} from '@modelcontextprotocol/sdk/server/stdio.js';
import {z} from 'zod';
import {Worker} from 'node:worker_threads';
import {readFileSync} from 'node:fs';
const version=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8')).version;
const file=z.object({name:z.string().min(1).max(240),text:z.string().max(1000000)}).strict();
const config=z.record(z.string(),z.unknown()).optional();
const annotations={readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false};
let active=false;
async function execute(action,payload){
 if(active)throw Error('Another audit is running');
 if(Buffer.byteLength(JSON.stringify(payload))>4*1024*1024)throw Error('Input exceeds 4 MiB');
 active=true;
 try{return await new Promise((resolve,reject)=>{
  const w=new Worker(new URL('./mcp-worker.js',import.meta.url),{workerData:{action,payload},resourceLimits:{maxOldGenerationSizeMb:256,maxYoungGenerationSizeMb:32}});
  let done=false;
  const finish=(e,v)=>{if(done)return;done=true;clearTimeout(timer);void w.terminate();e?reject(e):resolve(v);};
  const timer=setTimeout(()=>finish(Error('Audit timed out')),15000);
  w.once('message',m=>m.ok?finish(null,m.result):finish(Error(m.error)));
  w.once('error',e=>finish(e));w.once('exit',()=>finish(Error('Audit worker exited')));
 });}finally{active=false;}
}
export async function startMcp(){
 const server=new McpServer({name:'farsispec',version});
 const tool=(name,description,inputSchema)=>server.registerTool(name,{description,inputSchema,annotations},async args=>{
  try{const result=await execute(name,args);return {content:[{type:'text',text:JSON.stringify(result)}]};}
  catch(e){return {isError:true,content:[{type:'text',text:String(e.message??e)}]};}
 });
 tool('audit_catalog','Compare supplied translation file contents and return bilingual technical diagnostics. No filesystem access. Not a linguistic quality certificate.',{source:file,target:file,config});
 tool('audit_catalog_page','Audit the full catalog, return full totals and one page of active diagnostics. Not an importable complete report. Repeat with identical inputs and nextOffset.',{source:file,target:file,config,offset:z.number().int().min(0).optional(),pageSize:z.number().int().min(1).max(100).optional()});
 tool('explain_rule','Explain a FarsiSpec diagnostic in English and Persian.',{rule:z.string().min(1).max(128)});
 tool('list_rules','List available diagnostic rules and remediation.',{});
 tool('compare_reports','Compare two FarsiSpec reports with compatible scope.',{previous:z.record(z.string(),z.unknown()),current:z.record(z.string(),z.unknown())});
 tool('pseudo_catalog','Generate synthetic RTL test strings, not real translations.',{source:file,config});
 tool('calendar_check','Run reference Jalali calendar fixtures, not the caller application.',{});
 await server.connect(new StdioServerTransport());
 return server;
}
