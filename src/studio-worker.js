import {openProject} from './project-bundle.js';
import {parentPort,workerData} from 'node:worker_threads';
import {auditCatalog,parseCatalog,detectFormat,explainIssues,toHtml,toSarif,compareReports,pseudoCatalog,attachScope,importReport,comparePng,locateCatalogIssues} from './index.js';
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
  let r=attachScope(auditCatalog(catalog(source,'source'),catalog(target,'target'),config),{source:source.name,target:target.name,config});
  r=locateCatalogIssues(r,target.text,detectFormat(target.name));
  r.issues=explainIssues(r.issues);
  result=r;
 }else if(action==='project')result=openProject(payload.project);
 else if(action==='import')result=importReport(payload.report);
 else if(action==='visual'){
  const {before,after,options}=payload;
  if(typeof before!=='string'||typeof after!=='string'||before.length>14000000||after.length>14000000)throw Error('Invalid image payload');
  const r=comparePng(Buffer.from(before,'base64'),Buffer.from(after,'base64'),options);
  result={...r,diff:r.diff?r.diff.toString('base64'):null};
 }else if(action==='html')result=toHtml(importReport(payload.report),{language:payload.language});
 else if(action==='sarif')result=toSarif(importReport(payload.report),{artifact:payload.artifact});
 else if(action==='compare'){
  const {previous,current}=payload;
  if(!previous?.scope||!current?.scope||JSON.stringify(canonical(previous.scope))!==JSON.stringify(canonical(current.scope)))throw Error('Baseline scope or policy differs; select matching file names and configuration');
  result=compareReports(importReport(previous),importReport(current));
 }else if(action==='pseudo')result=pseudoCatalog(catalog(payload.source,'source'),payload.config??{});
 else throw Error('Unsupported action');
 const serialized=JSON.stringify(result);
 if(Buffer.byteLength(serialized)>20*1024*1024)throw Error('Report exceeds 20 MiB; split the catalog into modules');
 parentPort.postMessage({ok:true,result});
}catch(e){parentPort.postMessage({ok:false,error:String(e.message??e)});}
