import {createServer} from 'node:http';
import {randomBytes,timingSafeEqual} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {validateStudioSuite,runStudioSuite,resolveArtifactRoot} from './studio-suite.js';
import {Worker} from 'node:worker_threads';
const assets={
 '/':['../studio/index.html','text/html; charset=utf-8'],
 '/app.js':['../studio/app.js','text/javascript; charset=utf-8'],
 '/style.css':['../studio/style.css','text/css; charset=utf-8'],
 '/mark.svg':['../studio/mark.svg','image/svg+xml']
};
const maxBody=22*1024*1024;
const csp="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
function send(res,status,value,type='application/json; charset=utf-8'){
 res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','Content-Security-Policy':csp,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cross-Origin-Resource-Policy':'same-origin'});
 res.end(type.startsWith('application/json')?JSON.stringify(value):value);
}
async function body(req){
 const chunks=[];let size=0;
 for await(const c of req){size+=c.length;if(size>maxBody)throw Error('Request exceeds 22 MiB');chunks.push(c);}
 return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
function run(action,payload){
 return new Promise((resolve,reject)=>{
  const w=new Worker(new URL('./studio-worker.js',import.meta.url),{workerData:{action,payload},resourceLimits:{maxOldGenerationSizeMb:256,maxYoungGenerationSizeMb:32}});
  let done=false;
  const finish=(err,value)=>{if(done)return;done=true;clearTimeout(timer);void w.terminate();err?reject(err):resolve(value);};
  const timer=setTimeout(()=>finish(Error('Audit exceeded the 20 second limit; split the catalog')),20000);
  w.once('message',m=>m.ok?finish(null,m.result):finish(Error(m.error)));
  w.once('error',e=>finish(e));
  w.once('exit',()=>finish(Error('Audit worker exited')));
 });
}
export async function startStudio({port=4173,suite,baseline,artifactRoot}={}){
 if(!Number.isInteger(port)||port<0||port>65535)throw Error('Invalid port');
 if(suite)validateStudioSuite(suite,baseline);
 if(artifactRoot!==undefined){if(!suite)throw Error('Artifact retention requires a configured suite');artifactRoot=await resolveArtifactRoot(artifactRoot);}
 const token=randomBytes(32).toString('hex');let origin,active=false;
 const server=createServer(async(req,res)=>{
  try{
   if(req.headers.host!==new URL(origin).host)return send(res,403,{error:'Invalid host'});
   const path=req.url;
   if(req.method==='GET'&&Object.hasOwn(assets,path)){
    const [file,type]=assets[path];let data=await readFile(new URL(file,import.meta.url),'utf8');
    if(path==='/')data=data.replace('SESSION_TOKEN',token).replace('SUITE_ENABLED',suite?'true':'false');
    return send(res,200,data,type);
   }
   if(req.method!=='POST'||!path.startsWith('/api/'))return send(res,404,{error:'Not found'});
   const provided=String(req.headers['x-farsispec-token']??'');
   if(req.headers.origin!==origin||provided.length!==token.length||!timingSafeEqual(Buffer.from(provided),Buffer.from(token))||req.headers['content-type']!=='application/json')return send(res,403,{error:'Invalid local session'});
   const action=path.slice(5);
   if(!['audit','html','sarif','compare','pseudo','import','visual','project','browser'].includes(action))return send(res,404,{error:'Unknown action'});
   if(active)return send(res,429,{error:'Another audit is running'});
   active=true;
   try{const payload=await body(req);if(action==='browser'){if(!suite||!payload||typeof payload!=='object'||Array.isArray(payload)||Object.keys(payload).length)throw Error('Browser suite is disabled or request is invalid');send(res,200,{result:await runStudioSuite(suite,baseline,artifactRoot)});}else send(res,200,{result:await run(action,payload)});}
   catch(e){send(res,400,{error:String(e.message??e)});}
   finally{active=false;}
  }catch(e){if(!res.headersSent)send(res,400,{error:'Invalid request'});else res.end();}
 });
 server.requestTimeout=30000;server.headersTimeout=10000;
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve);});
 origin='http://127.0.0.1:'+server.address().port;
 return {server,url:origin,close:()=>new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()))};
}
