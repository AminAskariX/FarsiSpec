import {parentPort,workerData} from 'node:worker_threads';
import {auditCatalog,parseCatalog,detectFormat,attachScope,explainIssues,explainRule,listRules,compareReports,pseudoCatalog,auditJalali,locateJsonIssues} from './index.js';
const parse=(f,role)=>parseCatalog(f.text,detectFormat(f.name),{role});
try{
 const {action,payload:p}=workerData;let result;
 switch(action){
 case 'audit_catalog': result=attachScope(auditCatalog(parse(p.source,'source'),parse(p.target,'target'),p.config??{}),{source:p.source.name,target:p.target.name,config:p.config??{}});if(detectFormat(p.target.name)==='json')result=locateJsonIssues(result,p.target.text);result.issues=explainIssues(result.issues);break;
 case 'explain_rule':result=explainRule(p.rule);if(!result)throw Error('Unknown rule');break;
 case 'list_rules':result=listRules();break;
 case 'compare_reports':result=compareReports(p.previous,p.current);break;
 case 'pseudo_catalog':result=pseudoCatalog(parse(p.source,'source'),p.config??{});break;
 case 'calendar_check':result=auditJalali();break;
 default:throw Error('Unknown action');
 }
 if(Buffer.byteLength(JSON.stringify(result))>1000000)throw Error('Result exceeds 1 MB; split catalogs or reports');
 parentPort.postMessage({ok:true,result});
}catch(e){parentPort.postMessage({ok:false,error:String(e.message??e)});}
