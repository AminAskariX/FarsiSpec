import {parentPort,workerData} from 'node:worker_threads';
import {createHash} from 'node:crypto';
import {auditCatalog,parseCatalog,detectFormat,explainIssues,toHtml,toSarif,compareReports,pseudoCatalog} from './index.js';
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
function catalog(file,role){
 if(!file||typeof file.name!=='string'||typeof file.text!=='string'||file.name.length>240)throw Error('Invalid catalog file');
 return parseCatalog(file.text,detectFormat(file.name),{role});
}
try{
 const {action,payload}=workerData;
 let result;
 if(action==='audit'){
  const {source,target,config={}}=payload;
  const r=auditCatalog(catalog(source,'source'),catalog(target,'target'),config);
  r.issues=explainIssues(r.issues);
  r.scope={source:source.name,target:target.name,policyHash:createHash('sha256').update(JSON.stringify(canonical(config))).digest('hex')};
  result=r;
 }else if(action==='html')result=toHtml(payload.report,{language:payload.language});
 else if(action==='sarif')result=toSarif(payload.report,{artifact:payload.artifact});
 else if(action==='compare'){
  const {previous,current}=payload;
  if(!previous?.scope||!current?.scope||JSON.stringify(canonical(previous.scope))!==JSON.stringify(canonical(current.scope)))throw Error('Baseline scope or policy differs; select matching file names and configuration');
  result=compareReports(previous,current);
 }else if(action==='pseudo')result=pseudoCatalog(catalog(payload.source,'source'),payload.config??{});
 else throw Error('Unsupported action');
 const serialized=JSON.stringify(result);
 if(Buffer.byteLength(serialized)>20*1024*1024)throw Error('Report exceeds 20 MiB; split the catalog into modules');
 parentPort.postMessage({ok:true,result});
}catch(e){parentPort.postMessage({ok:false,error:String(e.message??e)});}
