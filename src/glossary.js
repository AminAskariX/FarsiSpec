// Project-owned terminology rules, not a linguistic quality oracle.
const normalize=s=>s.normalize('NFC').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u200c\s]+/gu,' ').trim().toLowerCase();
function contains(text,term){
 const t=normalize(term), s=normalize(text);
 let i=-1;
 while((i=s.indexOf(t,i+1))!==-1){
  const before=Array.from(s.slice(0,i)).at(-1)??'',after=Array.from(s.slice(i+t.length))[0]??'';
  if(!/[\p{L}\p{N}\p{M}]/u.test(before)&&!/[\p{L}\p{N}\p{M}]/u.test(after))return true;
 }
 return false;
}
export function validateGlossary(rules=[]){
 if(!Array.isArray(rules))throw Error('glossary must be an array');
 const ids=new Set();
 const strings=v=>Array.isArray(v)&&v.every(t=>typeof t==='string'&&normalize(t));
 for(const r of rules){
  if(!r||typeof r.id!=='string'||!r.id.trim()||ids.has(r.id)||typeof r.source!=='string'||!normalize(r.source)||!strings(r.preferred)||!r.preferred.length||(r.forbidden!==undefined&&!strings(r.forbidden))||(r.paths!==undefined&&(!strings(r.paths)||r.paths.some(p=>!p.startsWith('/'))))||!['warning','error'].includes(r.severity??'warning'))throw Error('Invalid glossary entry: '+String(r?.id));
  ids.add(r.id);
 }
 return rules;
}
export function inspectGlossary(source,target,path,rules){
 const issues=[];
 for(const r of rules){
  if(r.paths?.length&&!r.paths.some(p=>p===path||path.startsWith(p+'/')))continue;
  if(!contains(source,r.source))continue;
  const add=(rule,message,expected,actual)=>issues.push({rule,severity:r.severity??'warning',path,branch:r.id,message,expected,actual});
  if(!r.preferred.some(t=>contains(target,t)))add('glossary.preferred','Project-preferred translation was not found.',r.preferred,target);
  const hits=(r.forbidden??[]).filter(t=>contains(target,t));
  if(hits.length)add('glossary.forbidden','Project-disallowed terminology found.',r.preferred,hits);
 }
 return issues;
}
export function inspectConsistency(pairs){
 const groups=new Map();
 for(const {path,source,target} of pairs){
  if(!source.trim()||!target.trim())continue;
  const key=source.normalize('NFC').trim();
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push({path,target});
 }
 const out=[];
 for(const [source,items] of groups){
  if(new Set(items.map(i=>normalize(i.target))).size<2)continue;
  for(const item of items)out.push({rule:'glossary.inconsistent',severity:'warning',path:item.path,message:'Identical source text has different translations; context may justify this.',expected:source,actual:items.slice(0,20)});
 }
 return out;
}
