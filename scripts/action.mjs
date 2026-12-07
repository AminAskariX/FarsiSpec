import {readFile,mkdir,writeFile,appendFile,realpath} from 'node:fs/promises';
import {resolve,relative,isAbsolute,sep} from 'node:path';
import {auditCatalog,parseCatalog,detectFormat,toHtml,toSarif,explainIssues,attachScope,githubAnnotations,locateJsonIssues} from '../src/index.js';
const workspace=await realpath(process.env.GITHUB_WORKSPACE??process.cwd());
function inside(path){
 if(!path||isAbsolute(path)||/[\r\n]/.test(path))throw Error('Expected workspace-relative path');
 const p=resolve(workspace,path),r=relative(workspace,p);
 if(!r||r==='..'||r.startsWith('..'+sep)||isAbsolute(r))throw Error('Path must remain in workspace');
 return p;
}
async function input(path){
 const p=await realpath(inside(path)),r=relative(workspace,p);
 if(r==='..'||r.startsWith('..'+sep)||isAbsolute(r))throw Error('Symlink outside workspace');
 return p;
}
try{
 const load=async (path,role='target')=>parseCatalog(await readFile(await input(path),'utf8'),detectFormat(path),{role});
 const options=process.env.FS_CONFIG?JSON.parse(await readFile(await input(process.env.FS_CONFIG),'utf8')):{};
 let r=attachScope(auditCatalog(await load(process.env.FS_SOURCE,'source'),await load(process.env.FS_TARGET),options),{source:process.env.FS_SOURCE,target:process.env.FS_TARGET,config:options});
 if(detectFormat(process.env.FS_TARGET)==='json')r=locateJsonIssues(r,await readFile(await input(process.env.FS_TARGET),'utf8'));
 r.issues=explainIssues(r.issues);
 const dir=inside(process.env.FS_REPORT_DIR??'farsispec-report');
 // Require a new directory and verify the parent is not an escaping symlink.
 const parent=await realpath(resolve(dir,'..')),pr=relative(workspace,parent);
 if(pr==='..'||pr.startsWith('..'+sep)||isAbsolute(pr))throw Error('Report parent outside workspace');
 await mkdir(dir);
 await writeFile(resolve(dir,'report.json'),JSON.stringify(r,null,2),{flag:'wx'});
 await writeFile(resolve(dir,'report.html'),toHtml(r),{flag:'wx'});
 await writeFile(resolve(dir,'report.fa.html'),toHtml(r,{language:'fa'}),{flag:'wx'});
 await writeFile(resolve(dir,'report.sarif'),JSON.stringify(toSarif(r,{artifact:relative(workspace,inside(process.env.FS_TARGET)).split(sep).join('/')}),null,2),{flag:'wx'});
 if(process.env.FS_ANNOTATIONS==='true')for(const line of githubAnnotations(r,relative(workspace,inside(process.env.FS_TARGET)).split(sep).join('/')))console.log(line);
 const rel=relative(workspace,dir).split(sep).join('/');
 if(process.env.GITHUB_OUTPUT)await appendFile(process.env.GITHUB_OUTPUT,'report='+rel+'/report.json\nhtml='+rel+'/report.html\nerrors='+r.errors+'\nwarnings='+r.warnings+'\n');
 if(process.env.GITHUB_STEP_SUMMARY)await appendFile(process.env.GITHUB_STEP_SUMMARY,'## FarsiSpec\n\nErrors: '+r.errors+' · Warnings: '+r.warnings+'\n\nCatalog scope coverage: '+(r.coverage.coveragePercent??'N/A')+'%\n\nReports are local to the job.\n');
 if(!['true','false'].includes(process.env.FS_STRICT??'false'))throw Error('strict must be true or false');
 process.exitCode=r.errors||((process.env.FS_STRICT==='true')&&r.warnings)?1:0;
}catch(e){console.error('FarsiSpec action: '+JSON.stringify(e.message));process.exitCode=2;}
