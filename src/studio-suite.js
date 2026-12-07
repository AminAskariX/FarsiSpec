import {mkdtemp,rm,realpath,stat,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {validateSuite,runBrowserSuite} from './browser-suite.js';
import {explainIssues} from './guidance.js';
export function validateStudioSuite(config,baseline){
 const v=validateSuite(config);
 if(v.base.hostname!=='127.0.0.1'||v.base.protocol!=='http:')throw Error('Studio browser suite must use an explicitly configured http://127.0.0.1 origin');
 if(v.routes.length*v.viewports.length*v.engines.length>6)throw Error('Studio suite is limited to six route/viewport/engine combinations; use CLI for larger suites');
 if(v.routes.some(r=>r.visual)&&!baseline)throw Error('Studio visual suite requires a reviewed baseline directory');
 return v;
}
export async function resolveArtifactRoot(path){
 if(typeof path!=='string'||!path)throw Error('Invalid artifact root');
 const root=await realpath(path);if(!(await stat(root)).isDirectory())throw Error('Artifact root must be an existing directory');return root;
}
export async function runStudioSuite(config,baseline,artifactRoot){
 validateStudioSuite(config,baseline);
 let playwright;try{playwright=await import('playwright');}catch{throw Error('Install Playwright locally: npm install --no-save playwright');}
 const dir=await mkdtemp(join(artifactRoot??tmpdir(),'farsispec-studio-'));
 let retained=false;
 try{
  const result=await runBrowserSuite(playwright,config,{output:join(dir,'output'),baseline,sameOriginOnly:true});
  result.issues=explainIssues(result.issues);
  if(artifactRoot){result.suite.artifactDirectory=dir;await writeFile(join(dir,'report.json'),JSON.stringify(result,null,2),{flag:'wx',mode:0o600});retained=true;}
  return result;
 }finally{if(!retained)await rm(dir,{recursive:true,force:true});}
}
