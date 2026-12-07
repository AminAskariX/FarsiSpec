import gettext from 'gettext-parser';
// A deliberately small grammar: explicit common integer plural policies, no eval.
const forms=new Map([
 ['n>1','persian'],['1<n','persian'],['n>=2','persian'],['2<=n','persian'],
 ['n!=1','singular-only'],['1!=n','singular-only'],['n==1?0:1','singular-only'],
 ['0','single']
]);
export function inspectGettextPlural(text,{policy='persian'}={}){
 if(typeof text!=='string'||text.length>10000000||!['persian','singular-only','single'].includes(policy))throw Error('Invalid Gettext input or policy');
 const doc=gettext.po.parse(text,{validation:true});
 const entries=Object.values(doc.translations??{}).flatMap(g=>Object.values(g));
 const plural=entries.filter(e=>typeof e.msgid_plural==='string');
 const header=Object.entries(doc.headers??{}).find(([k])=>k.toLowerCase()==='plural-forms')?.[1]??'';
 const issues=[];
 if(!plural.length)return {issues,checked:0,policy,applicable:false};
 const m=/^\s*nplurals\s*=\s*(\d+)\s*;\s*plural\s*=\s*([^;]+)\s*;?\s*$/u.exec(header);
 let expression=m?.[2].replace(/\s/g,'')??'';
 // Strip only a matching outer pair; arbitrary parenthesis removal could change semantics.
 while(expression.startsWith('(')&&expression.endsWith(')')){
  let depth=0,whole=true;for(let i=0;i<expression.length;i++){if(expression[i]==='(')depth++;if(expression[i]===')')depth--;if(depth===0&&i!==expression.length-1){whole=false;break;}}
  if(!whole||depth!==0)break;expression=expression.slice(1,-1);
 }
 const actual=forms.get(expression),expectedSlots=policy==='single'?1:2;
 if(!m||Number(m[1])!==expectedSlots||actual!==policy)issues.push({rule:'gettext.plural-policy',severity:'error',path:'',message:'Plural-Forms header does not match the selected supported integer policy.',expected:{policy,slots:expectedSlots},actual:header});
 for(const e of plural)if(e.msgstr.length!==expectedSlots)issues.push({rule:'gettext.plural-slots',severity:'error',path:'/'+(e.msgctxt??'').replace(/~/g,'~0').replace(/\//g,'~1')+'/'+e.msgid.replace(/~/g,'~0').replace(/\//g,'~1'),message:'Plural message slot count differs from selected policy.',expected:expectedSlots,actual:e.msgstr.length});
 return {issues,checked:plural.length,policy,applicable:true};
}
