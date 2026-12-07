import {validLocation} from './locations.js';
// Escape workflow-command syntax; never emit catalog data as executable commands.
const data=s=>String(s).replace(/%/g,'%25').replace(/\r/g,'%0D').replace(/\n/g,'%0A');
const prop=s=>data(s).replace(/:/g,'%3A').replace(/,/g,'%2C');
export function githubAnnotations(report,artifact,{limit=20}={}){
 if(!Number.isInteger(limit)||limit<0||limit>100||typeof artifact!=='string'||!artifact||/[\r\n]/.test(artifact))throw Error('Invalid annotation options');
 const ordered=[...report.issues].sort((a,b)=>Number(b.severity==='error')-Number(a.severity==='error'));
 return ordered.slice(0,limit).map(i=>'::'+(i.severity==='error'?'error':'warning')+' file='+prop(artifact)+(validLocation(i.location)?',line='+i.location.line+',col='+i.location.column:'')+',title='+prop(i.rule)+'::'+data(String(i.message)+' ['+(i.path||'/')+']'));
}
