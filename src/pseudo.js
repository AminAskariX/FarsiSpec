import { parse, TYPE } from '@formatjs/icu-messageformat-parser';
// Arabic-script stress strings, not translations.
const letters='ابپتثجچحخدذرزژسشصضطظعغفقکگل';
const token=/⟦FSX:[A-Za-z0-9_-]+⟧|%%|%(?:\d+\$)?[sdif]|\{\{\s*[\w.-]+\s*\}\}|\{\s*[\w.-]+\s*\}|(?<![\w:]):[A-Za-z_]\w*|<[^<>]+>|&(?:#\d+|#x[\da-f]+|[a-z]+);|https?:\/\/[^\s<>]+/giu;
function transform(s){
 return s.replace(/⟦FSX:[A-Za-z0-9_-]+⟧|[A-Za-z]+/g,w=>w.startsWith('⟦FSX:')?w:[...w.toLowerCase()].map(c=>letters[c.charCodeAt(0)-97]).join('')+'ـ'.repeat(Math.ceil(w.length*.3)));
}
function simple(s){let out='',last=0;for(const m of s.matchAll(token)){out+=transform(s.slice(last,m.index))+m[0];last=m.index+m[0].length;}return out+transform(s.slice(last));}
const quote=s=>s.replace(/'/g,"''").replace(/[{}#<>]/g,c=>"'"+c+"'");
function serialize(nodes){
 return nodes.map(n=>{
  switch(n.type){
   case TYPE.literal:return quote(transform(n.value));
   case TYPE.argument:return '{'+n.value+'}';
   case TYPE.pound:return '#';
   case TYPE.tag:return '<'+n.value+'>'+serialize(n.children)+'</'+n.value+'>';
   case TYPE.number:case TYPE.date:case TYPE.time:{
    const kind=n.type===TYPE.number?'number':n.type===TYPE.date?'date':'time';
    if(n.style!=null&&typeof n.style!=='string')throw Error('Unsupported ICU style representation');
    return '{'+n.value+', '+kind+(n.style?', '+n.style:'')+'}';
   }
   case TYPE.select:case TYPE.plural:{
    const kind=n.type===TYPE.select?'select':n.pluralType==='ordinal'?'selectordinal':'plural';
    return '{'+n.value+', '+kind+', '+(n.type===TYPE.plural&&n.offset?'offset:'+n.offset+' ':'')+Object.entries(n.options).map(([k,v])=>k+' {'+serialize(v.value)+'}').join(' ')+'}';
   }
   default:throw Error('Unsupported ICU node');
  }
 }).join('');
}
export function pseudoText(text,{messageFormat='auto'}={}){
 if(typeof text!=='string'||!text.trim())return text;
 const numeric=/<\/?\d+\/?>/u.test(text);
 const icu=messageFormat==='icu'||((messageFormat==='auto'||messageFormat==='lingui')&&!numeric&&/\{\s*[\w.-]+\s*,\s*(plural|select|selectordinal|number|date|time)\b/u.test(text));
 if(numeric&&(messageFormat==='lingui'||messageFormat==='auto')&&/\{\s*[\w.-]+\s*,\s*(plural|select|selectordinal|number|date|time)\b/u.test(text))throw Error('Pseudo-localization of numeric rich-text ICU is not supported; use the application compiler');
 if(icu)return '⟦'+serialize(parse(text,{requiresOtherClause:true,shouldParseSkeletons:false}))+'⟧';
 return '⟦'+simple(text)+'⟧';
}
export function pseudoCatalog(value,options={}){
 if(typeof value==='string')return pseudoText(value,options);
 if(Array.isArray(value))return value.map(v=>pseudoCatalog(v,options));
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,pseudoCatalog(v,options)]));
 return value;
}
