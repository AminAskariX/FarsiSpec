import {parseStrictJson} from './strict-json.js';
import {parseDocument,isMap,isSeq,isScalar} from 'yaml';
import {poOffsets} from './po-locations.js';
import {readPhp,readXliff} from './structured-formats.js';
// Exact target positions only; absent keys do not acquire a fake parent line.
export function locateCatalogIssues(report,text,format='json'){
 if(!['json','yaml','yml','php','po','pot','xlf','xliff'].includes(format))return report;
 if(typeof text!=='string'||text.length>10000000)throw Error('Invalid target catalog');
 const original=text,offsets=new Map(),bom=text.startsWith('\ufeff')?1:0;
 const body=text.slice(bom),pointer=k=>k.replace(/~/g,'~0').replace(/\//g,'~1');
 if(format==='json')parseStrictJson(body,offsets);
 else if(format==='php')readPhp(body,offsets);
 else if(['po','pot'].includes(format))poOffsets(body,offsets);
 else if(['xlf','xliff'].includes(format))readXliff(body,'target',offsets);
 else{
  const doc=parseDocument(body,{schema:'core',uniqueKeys:true,strict:true});
  if(doc.errors.length||doc.warnings.length)throw Error('Invalid YAML');
  doc.toJS({maxAliasCount:0});
  function walk(node,path='',depth=0){
   if(depth>100)throw Error('Catalog nesting exceeds 100');
   if(isMap(node))for(const pair of node.items){
    // Complex YAML keys have no exact JSON pointer mapping.
    if(!isScalar(pair.key)||typeof pair.key.value!=='string')continue;
    const p=path+'/'+pointer(pair.key.value);
    if(pair.key.range)offsets.set(p,pair.key.range[0]);
    walk(pair.value,p,depth+1);
   }else if(isSeq(node))node.items.forEach((v,i)=>{const p=path+'/'+i;if(v?.range)offsets.set(p,v.range[0]);walk(v,p,depth+1);});
  }
  walk(doc.contents);
 }
 const starts=[0];
 for(let i=0;i<original.length;i++){if(original[i]==='\r'){if(original[i+1]==='\n')i++;starts.push(i+1);}else if(original[i]==='\n')starts.push(i+1);}
 const locate=i=>{
  const offset=offsets.get(i.path);
  if(offset===undefined||i.rule==='catalog.missing'||i.rule.startsWith('policy.'))return i;
  const pos=offset+bom;let lo=0,hi=starts.length;
  while(lo+1<hi){const mid=(lo+hi)>>1;if(starts[mid]<=pos)lo=mid;else hi=mid;}
  return {...i,location:{line:lo+1,column:pos-starts[lo]+1}};
 };
 return {...report,issues:report.issues.map(locate),...(report.suppressed?{suppressed:report.suppressed.map(x=>({...x,issue:locate(x.issue)}))}:{})};
}
export function locateJsonIssues(report,text){return locateCatalogIssues(report,text,'json');}
export function validLocation(location){return !!location&&Number.isSafeInteger(location.line)&&location.line>0&&Number.isSafeInteger(location.column)&&location.column>0;}
