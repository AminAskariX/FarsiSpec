import {parseStrictJson} from './strict-json.js';
import { parseDocument } from 'yaml';
import {readPo,readXliff,readPhp} from './structured-formats.js';
// Data-only readers; never evaluate catalog code.
export function parseCatalog(text,format='json',{role='target'}={}){
 if(typeof text!=='string')throw Error('Catalog must be text');
 if(text.length>10000000)throw Error('Catalog exceeds 10 million characters');
 if(!['source','target'].includes(role))throw Error('Invalid catalog role');
 text=text.replace(/^\ufeff/,'');
 let data;
 if(format==='json')data=parseStrictJson(text);
 else if(format==='yaml'||format==='yml'){
  const doc=parseDocument(text,{schema:'core',uniqueKeys:true,strict:true});
  if(doc.errors.length||doc.warnings.length)throw Error('Invalid YAML: '+[...doc.errors,...doc.warnings].map(e=>e.message).join('; '));
  data=doc.toJS({maxAliasCount:0});
 }else if(['po','pot'].includes(format))data=readPo(text,role);
 else if(['xlf','xliff'].includes(format))data=readXliff(text,role);
 else if(format==='php')data=readPhp(text);
 else throw Error('Unsupported catalog format: '+format);
 if(!data||typeof data!=='object')throw Error('Catalog root must be an object or array');
 function check(v,depth=0){
  if(depth>100)throw Error('Catalog nesting exceeds 100');
  if(v&&typeof v==='object'){
   if(!Array.isArray(v)&&Object.getPrototypeOf(v)!==Object.prototype&&Object.getPrototypeOf(v)!==null)throw Error('Unsupported catalog object');
   for(const [k,x] of Object.entries(v)){if(k==='__proto__'||k==='constructor'||k==='prototype')throw Error('Unsafe catalog key: '+k);check(x,depth+1);}
  }else if(!['string','number','boolean'].includes(typeof v)&&v!==null)throw Error('Unsupported catalog value');
  else if(typeof v==='number'&&!Number.isFinite(v))throw Error('Non-finite catalog number');
 }
 check(data);return data;
}
export function detectFormat(path){
 const ext=String(path).split('.').pop().toLowerCase();
 if(['json','yaml','yml','po','pot','xlf','xliff','php'].includes(ext))return ext;
 throw Error('Unsupported catalog file extension: '+ext);
}
