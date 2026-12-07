import {readFile,readdir,stat} from 'node:fs/promises';
import {resolve,join,sep} from 'node:path';
import assert from 'node:assert/strict';
import {parse} from 'parse5';
const root=resolve('dist/docs'),files=(await readdir(root)).filter(x=>x.endsWith('.html'));
const base=process.env.FS_DOCS_BASE_URL?.trim();
const walk=(n,fn)=>{fn(n);for(const x of n.childNodes??[])walk(x,fn);};
const attr=(n,k)=>n.attrs?.find(x=>x.name===k)?.value;
const failures=[];
for(const file of files){
 const html=await readFile(join(root,file),'utf8'),nodes=[];walk(parse(html),n=>nodes.push(n));
 const select=(name,key,val)=>nodes.filter(n=>n.tagName===name&&(!key||attr(n,key)===val));
 assert.equal(select('meta','name','description').length,1,file+' description');
 assert.equal(select('meta','name','robots').length,1,file+' robots');
 assert.equal(attr(select('meta','name','robots')[0],'content'),base?'index,follow':'noindex,nofollow');
 const lang=attr(select('html')[0],'lang');assert.ok(['en','fa'].includes(lang));
 assert.equal(attr(select('html')[0],'dir'),lang==='fa'?'rtl':'ltr');
 if(base){
  assert.equal(select('link','rel','canonical').length,1);
  assert.equal(select('link','rel','alternate').length,3);
  assert.equal(select('script','type','application/ld+json').length,1);
  JSON.parse(select('script','type','application/ld+json')[0].childNodes[0].value);
 }
 for(const n of nodes){
  if(!['a','link','img','script'].includes(n.tagName))continue;
  const href=attr(n,n.tagName==='img'||n.tagName==='script'?'src':'href');
  if(!href||href.startsWith('#')||/^(https?:|mailto:|data:)/i.test(href))continue;
  const target=resolve(root,decodeURIComponent(href.split(/[?#]/)[0]));
  if(!target.startsWith(root+sep)||!(await stat(target).catch(()=>null))?.isFile())failures.push(file+' -> '+href);
 }
}
assert.deepEqual(failures,[],'Broken local references');
if(base){
 const sitemap=await readFile(join(root,'sitemap.xml'),'utf8');
 assert.equal((sitemap.match(/<loc>/g)??[]).length,files.length);
 assert.match(await readFile(join(root,'robots.txt'),'utf8'),/Sitemap: https:\/\//);
}else assert.match(await readFile(join(root,'robots.txt'),'utf8'),/Disallow: \//);
console.log('PASS: '+files.length+' documentation pages, metadata, local links and '+(base?'public sitemap':'offline robots'));
