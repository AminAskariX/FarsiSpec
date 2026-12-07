import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
import {auditCatalog,parseCatalog,detectFormat,attachScope,explainIssues,locateCatalogIssues,toHtml,toSarif} from '../src/index.js';
const cases=[
 {id:'myip',repo:'AminAskariX/MyIP',sha:'6b06f15ea32e27057878fec9893b2b6dc89231dc',source:'frontend/locales/en.json',target:'frontend/locales/fa.json'},
 {id:'speedtest-general',repo:'AminAskariX/speedtest-tracker',sha:'cb31c4a27aa0da5f9c3ca68ad585a5c02783744c',source:'lang/en/general.php',target:'lang/fa/general.php'},
 {id:'speedtest-auth',repo:'AminAskariX/speedtest-tracker',sha:'cb31c4a27aa0da5f9c3ca68ad585a5c02783744c',source:'lang/en/auth.php',target:'lang/fa/auth.php'},
 {id:'beszel',repo:'henrygd/beszel',sha:'4c8b62b42ead4f6440a16eaca4c0d97d13ebf0a2',source:'internal/site/src/locales/en/en.po',target:'internal/site/src/locales/fa/fa.po'}
];
const read=async(c,path)=>{
 const r=await fetch('https://raw.githubusercontent.com/'+c.repo+'/'+c.sha+'/'+path,{redirect:'error',signal:AbortSignal.timeout(20000)});
 if(!r.ok)throw Error(c.id+': HTTP '+r.status);
 const b=await r.text();if(b.length>1000000)throw Error('Acceptance input too large');return b;
};
const pointer=k=>k.replace(/~/g,'~0').replace(/\//g,'~1');
function findShared(source,target,path=''){
 if(!source||typeof source!=='object'||!target||typeof target!=='object')return null;
 for(const k of Object.keys(source)){
  if(!Object.hasOwn(target,k))continue;
  const p=path+'/'+pointer(k);
  if(typeof source[k]==='string'&&source[k].trim()&&typeof target[k]==='string'&&target[k].trim())return {parent:target,key:k,path:p};
  const found=findShared(source[k],target[k],p);if(found)return found;
 }
 return null;
}
const dest=process.argv[2]??'acceptance-results';await mkdir(dest,{recursive:true});
const summary=[];
for(const c of cases){
 const [a,b]=await Promise.all([read(c,c.source),read(c,c.target)]);
 const started=performance.now(),source=parseCatalog(a,detectFormat(c.source),{role:'source'}),target=parseCatalog(b,detectFormat(c.target));
 let r=attachScope(auditCatalog(source,target),{source:c.source,target:c.target});
 r=locateCatalogIssues(r,b,detectFormat(c.target));
 r.issues=explainIssues(r.issues);
 assert.ok(r.coverage.total>0&&r.coverage.checked>0,c.id+' has real covered strings');
 const mutation=findShared(source,target);assert.ok(mutation,c.id+' requires shared string');
 const before=mutation.parent[mutation.key];delete mutation.parent[mutation.key];
 const changed=auditCatalog(source,target);
 assert.ok(changed.issues.some(i=>i.rule==='catalog.missing'&&i.path===mutation.path),c.id+' catches injected missing key');
 mutation.parent[mutation.key]=before;
 const rules={};for(const i of r.issues)rules[i.rule]=(rules[i.rule]??0)+1;
 const item={...c,strings:r.coverage.total,checked:r.coverage.checked,errors:r.errors,warnings:r.warnings,mutationDetected:true,elapsedMs:Math.round(performance.now()-started),rules};
 summary.push(item);console.log(JSON.stringify(item));
 await writeFile(join(dest,c.id+'.json'),JSON.stringify(r,null,2));
 await writeFile(join(dest,c.id+'.html'),toHtml(r));
 await writeFile(join(dest,c.id+'.sarif'),JSON.stringify(toSarif(r,{artifact:c.target}),null,2));
}
await writeFile(join(dest,'summary.json'),JSON.stringify(summary,null,2));
console.log('PASS: '+summary.length+' real pinned catalog pairs and injected missing-key regressions');
