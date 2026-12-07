import {parseCatalog,detectFormat} from './formats.js';
import {auditCatalog,attachScope,explainIssues,locateJsonIssues} from './index.js';
const validFile=f=>f&&typeof f.name==='string'&&f.name.length<=240&&f.name.length>0&&!/[/\\\u0000-\u001f]/u.test(f.name)&&typeof f.text==='string'&&Buffer.byteLength(f.text)<=10*1024*1024;
export function openProject(bundle){
 if(!bundle||bundle.kind!=='farsispec-project'||bundle.schemaVersion!==1||typeof bundle.name!=='string'||!bundle.name.trim()||bundle.name.length>80||!validFile(bundle.source)||!validFile(bundle.target)||!bundle.config||typeof bundle.config!=='object'||Array.isArray(bundle.config))throw Error('Invalid project bundle');
 const {name,source,target,config}=bundle;
 let report=attachScope(auditCatalog(parseCatalog(source.text,detectFormat(source.name),{role:'source'}),parseCatalog(target.text,detectFormat(target.name)),config),{source:source.name,target:target.name,config});
 if(detectFormat(target.name)==='json')report=locateJsonIssues(report,target.text);
 report.issues=explainIssues(report.issues);
 return {project:{kind:'farsispec-project',schemaVersion:1,name,source:{name:source.name,text:source.text},target:{name:target.name,text:target.text},config},report};
}
