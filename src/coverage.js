// Counts explicit catalog scope; does not infer linguistic quality or test unobserved UI.
export function catalogCoverage(sourceEntries,targetEntries,ignored,issues){
 const source=[...sourceEntries].filter(([,v])=>typeof v==='string');
 const counts={total:source.length,excluded:0,missing:0,wrongType:0,empty:0,checked:0,withErrors:0,withWarnings:0,clean:0};
 const errorPaths=new Set(issues.filter(i=>i.severity==='error').map(i=>i.path));
 const warningPaths=new Set(issues.filter(i=>i.severity==='warning').map(i=>i.path));
 for(const [path,value] of source){
  if(ignored.has(path)){counts.excluded++;continue;}
  if(!targetEntries.has(path)){counts.missing++;continue;}
  const t=targetEntries.get(path);
  if(typeof t!=='string'){counts.wrongType++;continue;}
  if(value.trim()&&!t.trim()){counts.empty++;continue;}
  counts.checked++;
  if(errorPaths.has(path))counts.withErrors++;
  else if(warningPaths.has(path))counts.withWarnings++;
  else counts.clean++;
 }
 const eligible=counts.total-counts.excluded;
 return {kind:'catalog',...counts,eligible,
  coveragePercent:eligible?Math.round(counts.checked/eligible*10000)/100:null,
  cleanPercent:counts.checked?Math.round(counts.clean/counts.checked*10000)/100:null};
}
export function runtimeCoverage(planned,executed,issues){
 const ids=new Set(executed);
 const failed=new Set(issues.filter(i=>i.severity==='error').map(i=>i.path));
 const failedExecuted=[...ids].filter(id=>failed.has(id)).length;
 return {kind:'runtime',planned,executed:ids.size,unexecuted:planned-ids.size,failedExecuted,passedExecuted:ids.size-failedExecuted,
 coveragePercent:planned?Math.round(ids.size/planned*10000)/100:null};
}
