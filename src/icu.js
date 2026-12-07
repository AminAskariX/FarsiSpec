import { parse, TYPE } from '@formatjs/icu-messageformat-parser';
export const isIcu = s => /\{\s*[\w.-]+\s*,\s*(plural|select|selectordinal|number|date|time)\b/u.test(s);
// Lingui rich-text components are numeric tags, unlike FormatJS XML-like tag names.
export const hasNumericTags=s=>/<\/?\d+\/?>/u.test(s);
function normalizeNumericTags(a,b){
 let prefix='fsNumericComponent';
 while(a.includes(prefix)||b.includes(prefix))prefix+='X';
 const convert=s=>s.replace(/<(\/?)(\d+)(\/?)>/gu,(match,close,id,single)=>{
  if(close&&single)return match;
  const name=prefix+(single?'Single':'Pair')+id;
  return single?'<'+name+'></'+name+'>':'<'+close+name+'>';
 });
 return [convert(a),convert(b)];
}
const sort = a => a.sort();
const eq = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const signature = n => JSON.stringify([n.type,n.value ?? '',n.type===TYPE.plural?n.pluralType:null,n.type===TYPE.plural?n.offset:null]);
const active = nodes => nodes.filter(n=>n.type!==TYPE.literal);
const style = n => typeof n.style==='string'?n.style:n.style?.tokens??n.style?.pattern??null;
export function auditIcu(source,target,path='',{numericTags=false}={}) {
 const issues=[];
 const add=(rule,message,expected,actual,branch='')=>issues.push({rule,severity:'error',path,message,expected,actual,branch});
 let a,b;
 if(numericTags)[source,target]=normalizeNumericTags(source,target);
 for(const [side,s] of [['source',source],['target',target]]) {
  try {
   if(s.length>50000)throw Error('Message exceeds 50000 characters');
   const ast=parse(s,{requiresOtherClause:true,shouldParseSkeletons:false});
   if(side==='source')a=ast;else b=ast;
  }catch(e){add('icu.syntax','Invalid ICU message in '+side,'Valid ICU MessageFormat',String(e.message));}
 }
 if(!a||!b)return issues;
 function compare(a,b,branch,depth=0){
  if(depth>50){add('icu.syntax','Nested message exceeds audit depth',50,depth,branch);return;}
  const aa=active(a),bb=active(b);
  const x=sort(aa.map(signature)),y=sort(bb.map(signature));
  if(!eq(x,y))add('icu.arguments','Argument, formatter, tag, pound token or multiplicity differs.',x,y,branch);
  // Match repeated same-name arguments by occurrence; ordering of distinct arguments is free.
  const pool=bb.slice();
  for(const n of aa){
   const i=pool.findIndex(m=>signature(m)===signature(n));
   if(i<0)continue;
   const m=pool.splice(i,1)[0], loc=branch+'/'+(n.value??'#');
   if(n.type===TYPE.number||n.type===TYPE.date||n.type===TYPE.time){
    if(!eq(style(n),style(m)))add('icu.style','Formatter style or skeleton differs.',style(n),style(m),loc);
   }
   if(n.type===TYPE.tag)compare(n.children,m.children,loc,depth+1);
   if(n.type!==TYPE.select&&n.type!==TYPE.plural)continue;
   const ak=Object.keys(n.options),bk=Object.keys(m.options);
   const required=n.type===TYPE.select?ak:ak.filter(k=>k==='other'||k.startsWith('='));
   const extra=n.type===TYPE.select?bk.filter(k=>!ak.includes(k)):bk.filter(k=>k.startsWith('=')&&!ak.includes(k));
   const missing=required.filter(k=>!bk.includes(k));
   if(missing.length||extra.length)add('icu.selectors','Required select or explicit numeric branches differ.',required,bk,loc);
   if(n.type===TYPE.plural){
    const categories=new Intl.PluralRules('fa',{type:n.pluralType}).resolvedOptions().pluralCategories;
    for(const k of categories)if(ak.includes(k)&&!bk.includes(k))add('icu.selectors','Persian-relevant source plural branch is missing.',k,bk,loc);
   }
   for(const k of bk){
    const from=Object.hasOwn(n.options,k)?n.options[k]:n.type===TYPE.plural&&!k.startsWith('=')?n.options.other:null;
    if(from)compare(from.value,m.options[k].value,loc+'['+k+']',depth+1);
   }
  }
 }
 compare(a,b,'');return issues;
}
