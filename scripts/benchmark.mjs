import {performance} from 'node:perf_hooks';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {auditCatalog,parseCatalog,locateJsonIssues} from '../src/index.js';
const args=process.argv.slice(2);
const sizes=(args[0]==='--worker'?args.slice(1):args).map(Number);
function measure(size){
 if(!Number.isInteger(size)||size<1||size>100000)throw Error('Benchmark size must be 1–100000');
 const source={},target={};
 for(let i=0;i<size;i++){source['key'+i]='Item {n} '+i;target['key'+i]=i%100===0?'کالا':'کالا {n} '+i;}
 const a=JSON.stringify(source),b=JSON.stringify(target);
 const start=performance.now(),memory=process.memoryUsage().heapUsed;
 let r=auditCatalog(parseCatalog(a),parseCatalog(b));r=locateJsonIssues(r,b);
 const elapsedMs=Math.round(performance.now()-start);
 if(r.errors!==Math.ceil(size/100)||r.coverage.checked!==size)throw Error('Benchmark correctness failed');
 return {strings:size,errors:r.errors,elapsedMs,heapDeltaMiB:Math.round((process.memoryUsage().heapUsed-memory)/1048576*100)/100,rssMiB:Math.round(process.memoryUsage().rss/1048576*100)/100,peakRssMiB:Math.round(process.resourceUsage().maxRSS/1024*100)/100};
}
if(args[0]==='--worker'){
 if(sizes.length!==1)throw Error('Expected single worker size');
 console.log(JSON.stringify(measure(sizes[0])));
}else{
 const results=(sizes.length?sizes:[1000,10000,50000]).map(size=>JSON.parse(execFileSync(process.execPath,[fileURLToPath(import.meta.url),'--worker',String(size)],{encoding:'utf8',timeout:60000})));
 console.log(JSON.stringify({node:process.version,platform:process.platform,arch:process.arch,isolatedProcesses:true,results},null,2));
}
