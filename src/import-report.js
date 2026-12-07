const count=n=>Number.isSafeInteger(n)&&n>=0;
const percent=(n,d)=>d?Math.round(n/d*10000)/100:null;
function validateCoverage(c){
 if(c?.kind==='catalog'){
  const fields=['total','excluded','missing','wrongType','empty','checked','withErrors','withWarnings','clean','eligible'];
  if(fields.some(k=>!count(c[k]))||c.total!==c.excluded+c.eligible||c.eligible!==c.missing+c.wrongType+c.empty+c.checked||c.checked!==c.withErrors+c.withWarnings+c.clean||c.coveragePercent!==percent(c.checked,c.eligible)||c.cleanPercent!==percent(c.clean,c.checked))throw Error('Inconsistent catalog coverage');
 }else if(c?.kind==='runtime'){
  const fields=['planned','executed','unexecuted','failedExecuted','passedExecuted'];
  if(fields.some(k=>!count(c[k]))||c.planned!==c.executed+c.unexecuted||c.executed!==c.failedExecuted+c.passedExecuted||c.coveragePercent!==percent(c.executed,c.planned))throw Error('Inconsistent runtime coverage');
 }else throw Error('Invalid coverage kind');
}
// Imported reports are untrusted evidence, not a fresh audit.
export function importReport(input){
 if(!input||typeof input!=='object'||input.schemaVersion!==1||!Array.isArray(input.issues)||input.issues.length>100000)throw Error('Invalid report');
 const issues=input.issues.map(i=>{
  if(!i||typeof i.rule!=='string'||typeof i.path!=='string'||typeof i.message!=='string'||(i.branch!==undefined&&typeof i.branch!=='string')||!['error','warning'].includes(i.severity))throw Error('Invalid diagnostic');
  return i;
 });
 const errors=issues.filter(i=>i.severity==='error').length;
 if(input.errors!==errors||input.warnings!==issues.length-errors||input.passed!==(errors===0))throw Error('Inconsistent report totals');
 if(input.coverage!==undefined)validateCoverage(input.coverage);
 if(input.suppressed!==undefined&&(!Array.isArray(input.suppressed)||input.suppressed.some(x=>!x?.issue||x.issue.severity!=='warning'||typeof x.issue.rule!=='string'||typeof x.issue.path!=='string'||typeof x.suppression?.reason!=='string'||typeof x.suppression?.expires!=='string')))throw Error('Invalid suppressed warnings');
 if(input.scope!==undefined&&(!input.scope||['source','target','engine','policyHash'].some(k=>typeof input.scope[k]!=='string')))throw Error('Invalid report scope');
 if(input.suite!==undefined&&(!input.suite||!Number.isInteger(input.suite.planned)||!Number.isInteger(input.suite.completed)||input.suite.completed<0||input.suite.completed>input.suite.planned||(input.suite.artifactDirectory!==undefined&&(typeof input.suite.artifactDirectory!=='string'||input.suite.artifactDirectory.length>4096))||!Array.isArray(input.suite.runs)||input.suite.runs.length>120||input.suite.runs.some(r=>!r||typeof r.id!=='string'||typeof r.engine!=='string'||typeof r.viewport!=='string'||typeof r.route!=='string'||(r.changedPercent!=null&&(!Number.isFinite(r.changedPercent)||r.changedPercent<0||r.changedPercent>100)))))throw Error('Invalid suite report');
 return input;
}
