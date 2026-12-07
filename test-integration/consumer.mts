import {auditCatalog,parseCatalog,locateCatalogIssues,attachScope,explainIssues,compareReports,importReport,toHtml,toSarif,comparePng,validateSuite,referenceAdapter,inspectContracts,openProject} from 'farsispec';
import type {Report,Options,SuiteConfig,PngComparison} from 'farsispec';
const options:Options={messageFormat:'lingui',digits:'any'};
const source=parseCatalog('{"title":"Hi {name}"}');
const target=parseCatalog('{"title":"سلام {name}"}');
const report:Report=attachScope(locateCatalogIssues(auditCatalog(source,target,options),'{"title":"سلام {name}"}'),{source:'en.json',target:'fa.json',config:options});
report.issues=explainIssues(report.issues);
const imported=importReport(JSON.parse(JSON.stringify(report)));
const diff=compareReports(imported,report);
const html:string=toHtml(report,{language:'fa'});
const sarif:unknown=toSarif(report);
const config:SuiteConfig={baseUrl:'http://127.0.0.1:8000',routes:[{id:'home',path:'/',ready:'main',visual:{}}]};
const host:string=validateSuite(config).base.hostname;
const sorted=await referenceAdapter.sortPersian(['کالا ۱۲','کالا ۲']);
const contracts=await inspectContracts(referenceAdapter,['sortPersian']);
function inspectPng(a:Uint8Array,b:Uint8Array):number{
 const r:PngComparison=comparePng(a,b);
 return r.dimensionMismatch?r.actual[0]:r.pixels;
}
const p=openProject({kind:'farsispec-project',schemaVersion:1,name:'example',source:{name:'en.json',text:'{"x":"Hello"}'},target:{name:'fa.json',text:'{"x":"سلام"}'},config:{}});
if(!report.passed||!diff.passed||!html.includes('FarsiSpec')||!sarif||host!=='127.0.0.1'||contracts.issues.length||!p.report.passed||!Array.isArray(sorted))throw Error('Installed package runtime smoke failed');
// @ts-expect-error invalid message format should be rejected
const invalid:Options={messageFormat:'unknown'};
void invalid;void inspectPng;
