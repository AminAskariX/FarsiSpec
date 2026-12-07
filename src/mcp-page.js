// A page is deliberately not a complete report and cannot be imported as one.
export function auditPage(report,{offset=0,pageSize=50}={}){
 if(!Number.isSafeInteger(offset)||offset<0||!Number.isInteger(pageSize)||pageSize<1||pageSize>100)throw Error('Invalid audit page');
 const total=report.issues.length;
 if(offset>total)throw Error('Offset exceeds diagnostic count');
 const diagnostics=report.issues.slice(offset,offset+pageSize);
 const next=offset+diagnostics.length;
 return {kind:'farsispec-audit-page',schemaVersion:1,summary:{errors:report.errors,warnings:report.warnings,passed:report.passed,coverage:report.coverage,scope:report.scope,suppressedCount:report.suppressed?.length??0},page:{offset,pageSize,total,returned:diagnostics.length,nextOffset:next<total?next:null},diagnostics};
}
