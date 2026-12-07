import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {listRules} from './guidance.js';
const engine=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8')).version;
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
export function policyHash(config){return createHash('sha256').update(JSON.stringify(canonical(config))).digest('hex');}
export function attachScope(report,{source,target,config={}}){
 if(typeof source!=='string'||!source||typeof target!=='string'||!target)throw Error('Scope requires source and target names');
 return {...report,scope:{source,target,policyHash:policyHash(config),engine}};
}
const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
export function applySuppressions(issues,entries=[],asOf=new Date().toISOString().slice(0,10)){
 if(!Array.isArray(entries)||!validDate(asOf))throw Error('Invalid suppression policy or date');
 const known=new Set(listRules().map(r=>r.rule)),ids=new Set(),matches=new Set();
 const key=x=>JSON.stringify([x.rule,x.path,x.branch??'']);
 for(const e of entries){
  if(!e||typeof e.id!=='string'||!e.id.trim()||ids.has(e.id)||!known.has(e.rule)||typeof e.path!=='string'||(e.path!==''&&!e.path.startsWith('/'))||typeof e.reason!=='string'||e.reason.trim().length<5||!validDate(e.expires)||(e.branch!==undefined&&typeof e.branch!=='string')||matches.has(key(e)))throw Error('Invalid or duplicate suppression: '+String(e?.id));
  ids.add(e.id);matches.add(key(e));
 }
 const active=[],suppressed=[],notices=[];
 for(const i of issues){
  const e=entries.find(x=>key(x)===key(i));
  // Structural and security errors are never hidden by a suppression.
  if(e&&e.expires>=asOf&&i.severity==='warning')suppressed.push({issue:i,suppression:{...e}});
  else active.push(i);
 }
 for(const e of entries){
  const found=issues.filter(i=>key(i)===key(e));
  const rule=e.expires<asOf?'policy.expired':found.some(i=>i.severity==='error')?'policy.unsuppressible':!found.length?'policy.unused':null;
  if(rule)notices.push({rule,severity:'warning',path:e.path,branch:e.id,message:rule==='policy.expired'?'Suppression has expired.':rule==='policy.unsuppressible'?'Errors cannot be suppressed by this policy.':'Suppression did not match a current diagnostic.',actual:{reason:e.reason,expires:e.expires}});
 }
 return {issues:[...active,...notices],suppressed,asOf};
}
