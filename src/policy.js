import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {listRules} from './guidance.js';
const engine=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8')).version;
function canonical(v,depth=0,seen=new Set()){
 if(depth>100)throw Error('Policy nesting exceeds 100');
 if(v===null||typeof v==='string'||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v))return v;
 if(!v||typeof v!=='object'||seen.has(v)||(!Array.isArray(v)&&![Object.prototype,null].includes(Object.getPrototypeOf(v))))throw Error('Policy must contain acyclic JSON data');
 seen.add(v);
 try{return Array.isArray(v)?v.map(x=>canonical(x,depth+1,seen)):Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k],depth+1,seen)]));}
 finally{seen.delete(v);}
}
export function policyHash(config){return createHash('sha256').update(JSON.stringify(canonical(config))).digest('hex');}
export function attachScope(report,{source,target,config={}}){
 if(typeof source!=='string'||!source||typeof target!=='string'||!target)throw Error('Scope requires source and target names');
 return {...report,scope:{source,target,policyHash:policyHash(config),engine}};
}
const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
export function applySuppressions(issues,entries=[],asOf=new Date().toISOString().slice(0,10)){
 if(!Array.isArray(entries)||!validDate(asOf))throw Error('Invalid suppression policy or date');
 const known=new Set(listRules().map(r=>r.rule)),ids=new Set(),matches=new Map();
 const key=x=>JSON.stringify([x.rule,x.path,x.branch??'']);
 for(const e of entries){
  if(!e||typeof e.id!=='string'||!e.id.trim()||ids.has(e.id)||!known.has(e.rule)||typeof e.path!=='string'||(e.path!==''&&!e.path.startsWith('/'))||typeof e.reason!=='string'||e.reason.trim().length<5||!validDate(e.expires)||(e.branch!==undefined&&typeof e.branch!=='string')||matches.has(key(e)))throw Error('Invalid or duplicate suppression: '+String(e?.id));
  ids.add(e.id);matches.set(key(e),e);
 }
 const active=[],suppressed=[],notices=[],foundByKey=new Map();
 for(const i of issues){
  const k=key(i),e=matches.get(k);
  if(e)foundByKey.set(k,Math.max(foundByKey.get(k)??0,i.severity==='error'?2:1));
  // Structural and security errors are never hidden by a suppression.
  if(e&&e.expires>=asOf&&i.severity==='warning')suppressed.push({issue:i,suppression:{...e}});
  else active.push(i);
 }
 for(const e of entries){
  const found=foundByKey.get(key(e))??0;
  const rule=e.expires<asOf?'policy.expired':found===2?'policy.unsuppressible':!found?'policy.unused':null;
  if(rule)notices.push({rule,severity:'warning',path:e.path,branch:e.id,message:rule==='policy.expired'?'Suppression has expired.':rule==='policy.unsuppressible'?'Errors cannot be suppressed by this policy.':'Suppression did not match a current diagnostic.',actual:{reason:e.reason,expires:e.expires}});
 }
 return {issues:[...active,...notices],suppressed,asOf};
}
