import {validLocation} from './locations.js';
// Compare rule/path/branch/severity identities as a multiset; no score hides errors.
function validate(r){if(r?.schemaVersion!==1||!Array.isArray(r.issues)||r.issues.some(i=>typeof i?.rule!=='string'||typeof i.path!=='string'||!['error','warning'].includes(i.severity)))throw Error('Expected a schemaVersion 1 FarsiSpec report');}
const key=i=>JSON.stringify([i.rule,i.path,i.branch??'',i.severity]);
export function compareReports(previous,current){
 validate(previous);validate(current);
 if(previous.scope||current.scope){const keys=['source','target','policyHash','engine'];if(!previous.scope||!current.scope||keys.some(k=>typeof previous.scope[k]!=='string'||previous.scope[k]!==current.scope[k]))throw Error('Baseline scope, policy or engine differs');}
 const old=new Map();
 for(const i of previous.issues){const k=key(i);if(!old.has(k))old.set(k,[]);old.get(k).push(i);}
 const introduced=[],persisting=[];
 for(const i of current.issues){const a=old.get(key(i));if(a?.length){a.shift();persisting.push(i);}else introduced.push(i);}
 const resolved=[...old.values()].flat();
 return {introduced,persisting,resolved,passed:!introduced.some(i=>i.severity==='error')};
}
export function toSarif(report,{artifact='locales/fa.json'}={}){
 validate(report);
 if(typeof artifact!=='string'||!artifact||/^(?:[a-z]+:|[/\\])/i.test(artifact)||artifact.split(/[\\/]/).includes('..'))throw Error('SARIF artifact must be a repository-relative path');
 const ids=[...new Set(report.issues.map(i=>i.rule))].sort();
 return {version:'2.1.0',$schema:'https://json.schemastore.org/sarif-2.1.0.json',runs:[{tool:{driver:{name:'FarsiSpec',informationUri:'https://github.com/AminAskariX/FarsiSpec',rules:ids.map(id=>({id,name:id}))}},results:report.issues.map(i=>({ruleId:i.rule,level:i.severity,message:{text:i.message+' ['+(i.path||'/')+(i.branch?' '+i.branch:'')+']'},locations:[{physicalLocation:{artifactLocation:{uri:artifact.split('/').map(encodeURIComponent).join('/')},...(validLocation(i.location)?{region:{startLine:i.location.line,startColumn:i.location.column}}:{})},logicalLocations:[{fullyQualifiedName:i.path||'/',kind:'member'}]}]}))}]};
}
