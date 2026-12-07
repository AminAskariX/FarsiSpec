import {performance} from 'node:perf_hooks';
import {auditCatalog,parseCatalog,locateJsonIssues} from '../src/index.js';
const sizes=process.argv.slice(2).map(Number);
const results=[];
for(const size of sizes.length?sizes:[1000,10000,50000]){
 if(!Number.isInteger(size)||size<1||size>100000)throw Error('Benchmark size must be 1–100000');
 const source={},target={};
 for(let i=0;i<size;i++){source['key'+i]='Item {n} '+i;target['key'+i]=i%100===0?'کالا':'کالا {n} '+i;}
 const a=JSON.stringify(source),b=JSON.stringify(target);
 const start=performance.now(),memory=process.memoryUsage().heapUsed;
 let r=auditCatalog(parseCatalog(a),parseCatalog(b));r=locateJsonIssues(r,b);
 const elapsedMs=Math.round(performance.now()-start);
 if(r.errors!==Math.ceil(size/100)||r.coverage.checked!==size)throw Error('Benchmark correctness failed');
 results.push({strings:size,errors:r.errors,elapsedMs,heapDeltaMiB:Math.round((process.memoryUsage().heapUsed-memory)/1048576*100)/100,rssMiB:Math.round(process.memoryUsage().rss/1048576*100)/100});
}
console.log(JSON.stringify({node:process.version,platform:process.platform,arch:process.arch,results},null,2));
