import {parseFragment} from 'parse5';
// Compare parsed structure, not literal prose. This is not an HTML sanitizer.
const translatedAttrs=new Set(['title','alt','aria-label','placeholder','aria-description']);
function read(html){
 const errors=[];
 const root=parseFragment(html,{sourceCodeLocationInfo:true,onParseError:e=>errors.push(e.code)});
 function shape(parent,depth=0){
  if(depth>100)throw Error('Markup nesting exceeds 100');
  return (parent.childNodes??[]).filter(n=>n.tagName).map(n=>{
   // HTML parser repairs some unclosed tags without emitting a parse error.
   const loc=n.sourceCodeLocation;
   const voidTag=n.namespaceURI==='http://www.w3.org/1999/xhtml'&&['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'].includes(n.tagName);
   if(loc&&!voidTag&&!loc.endTag&&!(n.namespaceURI!=='http://www.w3.org/1999/xhtml'&&/\/>$/.test(html.slice(loc.startOffset,loc.endOffset))))errors.push('missing-end-tag:'+n.tagName);
   const attrs=(n.attrs??[]).map(a=>[a.namespace??'',a.name,translatedAttrs.has(a.name)?(a.value.trim()?'nonempty':'empty'):a.value]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b),'en'));
   return {tag:n.tagName,ns:n.namespaceURI,attrs,children:shape(n.content??n,depth+1)};
  });
 }
 return {shape:shape(root),errors};
}
export function auditMarkup(source,target,path=''){
 if(typeof source!=='string'||typeof target!=='string')throw Error('Markup requires strings');
 if(source.length>100000||target.length>100000)throw Error('Markup exceeds 100000 characters');
 const a=read(source),b=read(target),issues=[];
 const add=(rule,message,expected,actual)=>issues.push({rule,severity:'error',path,message,expected,actual});
 if(a.errors.length||b.errors.length)add('markup.syntax','HTML fragment has parser errors or missing explicit closing tags.',a.errors,b.errors);
 if(JSON.stringify(a.shape)!==JSON.stringify(b.shape))add('template.markup','HTML element nesting, technical attributes or translated attribute presence differs.',a.shape,b.shape);
 return issues;
}
