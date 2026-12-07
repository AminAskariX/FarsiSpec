import {parseStrictJson} from './strict-json.js';
// Exact target positions only; absent keys do not acquire a fake parent line.
export function locateJsonIssues(report,text){
 if(typeof text!=='string'||text.length>10000000)throw Error('Invalid target JSON');
 const original=text,offsets=new Map(),bom=text.startsWith('\ufeff')?1:0;
 parseStrictJson(text.slice(bom),offsets);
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
export function validLocation(location){return !!location&&Number.isSafeInteger(location.line)&&location.line>0&&Number.isSafeInteger(location.column)&&location.column>0;}
