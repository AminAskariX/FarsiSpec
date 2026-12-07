import {mkdtemp,rm} from 'node:fs/promises';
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
export async function runStudioSuite(config,baseline){
 validateStudioSuite(config,baseline);
 let playwright;try{playwright=await import('playwright');}catch{throw Error('Install Playwright locally: npm install --no-save playwright');}
 const dir=await mkdtemp(join(tmpdir(),'farsispec-studio-'));
 try{
  const result=await runBrowserSuite(playwright,config,{output:join(dir,'output'),baseline,sameOriginOnly:true});
  result.issues=explainIssues(result.issues);return result;
 }finally{await rm(dir,{recursive:true,force:true});}
}
