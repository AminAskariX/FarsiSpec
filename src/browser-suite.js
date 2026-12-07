import {mkdir,readFile,writeFile,stat} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {policyHash} from './policy.js';
import {inspectPage} from './browser.js';
import {inspectScenario} from './scenarios.js';
import {inspectAccessibility,inspectMixedDirection} from './accessibility.js';
import {comparePng} from './visual.js';
import {report} from './index.js';
const id=s=>typeof s==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(s);
const browsers=['chromium','firefox','webkit'];
export function validateSuite(config){
 if(!config||typeof config!=='object')throw Error('Invalid browser suite');
 if(config.environmentLabel!==undefined&&(typeof config.environmentLabel!=='string'||!config.environmentLabel.trim()||config.environmentLabel.length>160))throw Error('Invalid visual environment label');
 const base=new URL(config.baseUrl);
 if(!['http:','https:'].includes(base.protocol)||base.username||base.password||base.search||base.hash||base.pathname!=='/')throw Error('baseUrl must be an HTTP(S) origin');
 if(!Array.isArray(config.routes)||!config.routes.length||config.routes.length>20)throw Error('Expected 1–20 routes');
 const seen=new Set();
 for(const r of config.routes){
  if(!id(r?.id)||seen.has(r.id)||typeof r.path!=='string'||!r.path.startsWith('/')||new URL(r.path,base).origin!==base.origin||typeof r.ready!=='string'||!r.ready)throw Error('Invalid route or missing readiness selector');
  seen.add(r.id);
  if(r.setup!==undefined){const s=r.setup;if(!s||typeof s.path!=='string'||!s.path.startsWith('/')||new URL(s.path,base).origin!==base.origin||typeof s.ready!=='string'||!s.ready||!s.scenario||!Array.isArray(s.scenario.steps)||!s.scenario.steps.length||s.scenario.steps.length>30)throw Error('Invalid route setup');}
  if(r.visual!==undefined&&(typeof r.visual!=='object'||!r.visual||Array.isArray(r.visual)))throw Error('Invalid visual policy');
  if(r.visual){const {channelTolerance=0,maxChangedPercent=0}=r.visual;if(!Number.isInteger(channelTolerance)||channelTolerance<0||channelTolerance>255||!Number.isFinite(maxChangedPercent)||maxChangedPercent<0||maxChangedPercent>100)throw Error('Invalid visual threshold');}
 }
 const viewports=config.viewports??[{id:'mobile',width:360,height:800},{id:'desktop',width:1440,height:900}];
 const vs=new Set();
 if(!Array.isArray(viewports)||!viewports.length||viewports.length>6||viewports.some(v=>!id(v?.id)||vs.has(v.id)||!vs.add(v.id)||!Number.isInteger(v.width)||!Number.isInteger(v.height)||v.width<240||v.width>2400||v.height<240||v.height>1800))throw Error('Invalid viewports');
 const matrixKeys=viewports.flatMap(v=>config.routes.map(r=>v.id+'-'+r.id));
 if(new Set(matrixKeys).size!==matrixKeys.length)throw Error('Ambiguous viewport/route artifact names');
 const engines=config.engines??['chromium'];
 if(!Array.isArray(engines)||!engines.length||engines.some(e=>!browsers.includes(e))||new Set(engines).size!==engines.length||engines.length*viewports.length*config.routes.length>120)throw Error('Invalid engines or suite size');
 return {base,viewports,engines,routes:config.routes};
}
export async function runBrowserSuite(playwright,config,{output,baseline,record=false,sameOriginOnly=false}={}){
 const {base,viewports,engines,routes}=validateSuite(config);
 if(typeof output!=='string'||!output)throw Error('New output directory required');
 if(routes.some(r=>r.visual)&&!baseline)throw Error('Visual routes require baseline directory');
 const out=resolve(output),baseDir=baseline?resolve(baseline):null;
 if(out===baseDir)throw Error('Output and baseline must differ');
 await mkdir(out);
 const manifest={schemaVersion:2,policyHash:policyHash(config),environment:{platform:process.platform,arch:process.arch,label:config.environmentLabel??null,browsers:{}}};
 let stored=null;
 if(record&&baseDir)await mkdir(baseDir);
 if(!record&&routes.some(r=>r.visual)){
  stored=JSON.parse(await readFile(join(baseDir,'manifest.json'),'utf8'));
  if(stored.schemaVersion!==2)throw Error('Visual baseline must be re-recorded for environment metadata (schema 2)');
  if(stored.policyHash!==manifest.policyHash)throw Error('Visual baseline suite configuration differs');
  if(stored.environment?.platform!==manifest.environment.platform||stored.environment?.arch!==manifest.environment.arch||stored.environment?.label!==manifest.environment.label)throw Error('Visual baseline platform or environment label differs');
 }
 const issues=[],runs=[];
 const add=(rule,path,message,expected,actual)=>issues.push({rule,severity:'error',path,message,expected,actual});
 for(const engine of engines){
  let browser;
  try{browser=await playwright[engine].launch({headless:true});}
  catch(e){add('suite.engine',engine,'Browser could not launch.',engine,String(e.message));continue;}
  try{
   const version=browser.version();manifest.environment.browsers[engine]=version;
   if(stored&&stored.environment?.browsers?.[engine]!==version){add('visual.environment',engine,'Browser version differs from the reviewed visual baseline.',stored.environment?.browsers?.[engine]??null,version);continue;}
   for(const v of viewports)for(const route of routes){
    const key=engine+'-'+v.id+'-'+route.id;
    const run={id:key,engine,viewport:v.id,route:route.id,completed:false,visual:route.visual?'pending':'not-requested'};
    runs.push(run);let context,page;
    const prefix=i=>({...i,path:key+'/'+i.path});
    try{
     context=await browser.newContext({viewport:{width:v.width,height:v.height},deviceScaleFactor:1,locale:'fa-IR',timezoneId:'Asia/Tehran',colorScheme:'light',reducedMotion:'reduce',...(sameOriginOnly?{serviceWorkers:'block'}:{})});
     if(sameOriginOnly){
      await context.route('**/*',route=>{try{return new URL(route.request().url()).origin===base.origin?route.continue():route.abort();}catch{return route.abort();}});
      if(typeof context.routeWebSocket==='function')await context.routeWebSocket('**/*',ws=>ws.close());
     }
     page=await context.newPage();page.setDefaultTimeout(5000);
     if(route.setup){
      const setup=route.setup;
      try{
       const start=await page.goto(new URL(setup.path,base).href,{waitUntil:'domcontentloaded',timeout:15000});
       if(!start||!start.ok()||new URL(page.url()).origin!==base.origin)throw Error('Unexpected setup response');
       await page.locator(setup.ready).waitFor({state:'visible',timeout:5000});
       const s=await inspectScenario(page,setup.scenario);run.setup={planned:s.planned,executed:s.executed.length};
       if(s.issues.length||s.executed.length!==s.planned||new URL(page.url()).origin!==base.origin)throw Error('Setup failed');
       run.setup.passed=true;
      }catch{throw Error('Route setup failed; inspect trusted test application separately.');}
     }
     const response=await page.goto(new URL(route.path,base).href,{waitUntil:'domcontentloaded',timeout:15000});
     if(!response||!response.ok()||new URL(page.url()).origin!==base.origin)throw Error('Unexpected navigation response or origin');
     await page.locator(route.ready).waitFor({state:'visible',timeout:5000});
     const layout=await inspectPage(page,route.layout??{});issues.push(...layout.issues.map(prefix));
     if(route.mixed)issues.push(...(await inspectMixedDirection(page,route.mixed)).issues.map(prefix));
     if(route.accessibility)issues.push(...(await inspectAccessibility(page,route.accessibility===true?{}:route.accessibility)).issues.map(prefix));
     if(route.scenario){const s=await inspectScenario(page,route.scenario);issues.push(...s.issues.map(prefix));run.scenario={planned:s.planned,executed:s.executed.length};if(s.executed.length!==s.planned)throw Error('Scenario incomplete');}
     if(route.visual){
      await page.evaluate(()=>document.fonts.ready);
      const shot=await page.screenshot({animations:'disabled',caret:'hide',timeout:10000});
      await writeFile(join(out,key+'.png'),shot,{flag:'wx'});
      const path=join(baseDir,key+'.png');
      if(record){await writeFile(path,shot,{flag:'wx'});run.visual='recorded';}
      else{
       let old;
       try{if((await stat(path)).size>20*1024*1024)throw Error('Baseline too large');old=await readFile(path);}
       catch(e){add('visual.baseline',key,'Reviewed baseline is missing or unreadable.',key+'.png',String(e.message));run.visual='missing';}
       if(old){
        const d=comparePng(old,shot,route.visual);run.visual=d.passed?'passed':'failed';run.changedPercent=d.changedPercent;
        if(!d.passed){add('visual.changed',key,'Screenshot differs from baseline.',d.dimensionMismatch?d.expected:route.visual.maxChangedPercent??0,d.dimensionMismatch?d.actual:d.changedPercent);if(d.diff)await writeFile(join(out,key+'.diff.png'),d.diff,{flag:'wx'});}
       }
      }
     }
     run.completed=true;
    }catch(e){add('suite.execution',key,'Route audit could not complete.',route.path,String(e.message));if(page&&(!route.setup||run.setup?.passed===true))try{await page.screenshot({path:join(out,key+'.failure.png'),timeout:3000});}catch{}}
    finally{if(context)await context.close();}
   }
  }finally{await browser.close();}
 }
 if(record&&baseDir)await writeFile(join(baseDir,'manifest.json'),JSON.stringify(manifest,null,2),{flag:'wx'});
 return {...report(issues),suite:{environment:manifest.environment,planned:engines.length*viewports.length*routes.length,completed:runs.filter(r=>r.completed).length,runs,recording:record}};
}
