import {mkdir,readFile,writeFile,readdir,cp,rm} from 'node:fs/promises';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {marked} from 'marked';
import {createSeo,guideDescription} from './docs-seo.mjs';
import {auditCatalog,explainIssues,listRules} from '../src/index.js';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),dist=join(root,'dist','docs');
const docs=join(root,'docs'),site=join(root,'site'),repo='https://github.com/AminAskariX/FarsiSpec';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const names=(await readdir(docs)).filter(n=>/\.(en|fa)\.md$/.test(n)).sort();
const guideNames=new Set(names);
const version=JSON.parse(await readFile(join(root,'package.json'),'utf8')).version;
const seo=createSeo(process.env.FS_DOCS_BASE_URL?.trim(),version);
const guides=[];
for(const name of names){
 const md=await readFile(join(docs,name),'utf8'),lang=name.endsWith('.fa.md')?'fa':'en';
 const title=md.match(/^#\s+(.+)$/m)?.[1]??name;
 guides.push({name,lang,title,url:name.replace(/\.md$/,'.html'),md});
}
const words={
 en:{brand:'Persian localization engineering',home:'Overview',guides:'Guides',search:'Search documentation',hero:'Verify Persian localization with evidence.',intro:'A technical audit toolkit for developers who do not read Persian. Catalogs, runtime contracts, browser tests and regression reports.',start:'Start here',try:'Interactive example',sample:'Precomputed reports from the actual engine; no files are uploaded.',broken:'Defective translation',fixed:'Corrected translation',errors:'Errors',warnings:'Warnings',rules:'Rules',limits:'Technical checks do not certify meaning or naturalness. Human review remains essential.',all:'All guides',no:'No matching guides',source:'Source repository',other:'فارسی'},
 fa:{brand:'مهندسی بومی‌سازی فارسی',home:'معرفی',guides:'راهنماها',search:'جستجوی مستندات',hero:'فارسی‌سازی را با شواهد فنی بسنجید.',intro:'ابزار ممیزی فنی برای توسعه‌دهندگان فارسی‌زبان و غیرفارسی‌زبان؛ فایل ترجمه، قرارداد اجرایی، آزمون مرورگر و گزارش پسرفت.',start:'شروع کار',try:'نمونه تعاملی',sample:'گزارش‌های واقعی از موتور برنامه در زمان ساخت سایت؛ هیچ فایلی ارسال نمی‌شود.',broken:'ترجمه دارای نقص',fixed:'ترجمه اصلاح‌شده',errors:'خطا',warnings:'هشدار',rules:'قوانین',limits:'آزمون فنی تضمین‌کننده معنا یا طبیعی بودن ترجمه نیست. بازبینی انسانی ضروری است.',all:'تمام راهنماها',no:'راهنمای منطبق پیدا نشد',source:'مخزن سورس',other:'English'}
};
const link=(url,label)=>'<a href="'+esc(url)+'">'+esc(label)+'</a>';
function shell(lang,title,body,other,current,desc){
 const w=words[lang],home=lang==='fa'?'fa.html':'index.html';
 const pageTitle=title==='FarsiSpec'?'FarsiSpec — '+w.brand:title+' · FarsiSpec';
 const metadata=seo.head({lang,title:pageTitle,desc,current,other});
 return '<!doctype html><html lang="'+lang+'" dir="'+(lang==='fa'?'rtl':'ltr')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'self\'; style-src \'self\'; img-src \'self\'; base-uri \'none\'; form-action \'none\'"><title>'+esc(pageTitle)+'</title>'+metadata+'<link rel="icon" href="mark.svg"><link rel="stylesheet" href="style.css"><script defer src="data.js"></script><script defer src="app.js"></script></head><body><a class="skip" href="#content">'+(lang==='fa'?'رفتن به محتوا':'Skip to content')+'</a><header><a class="brand" href="'+home+'"><img src="mark.svg" width="38" height="38" alt=""><span>FarsiSpec <small>'+esc(w.brand)+'</small></span></a><nav aria-label="'+(lang==='fa'?'ناوبری اصلی':'Main navigation')+'">'+link(home,w.home)+link(home+'#guides',w.guides)+link(other,w.other)+link(repo,'GitHub')+'<button id="theme" type="button" aria-label="'+(lang==='fa'?'پوسته':'Theme')+'">◐</button></nav></header><main id="content" tabindex="-1">'+body+'</main><footer><span>FarsiSpec · v'+esc(version)+' · MIT</span><span>طراحی و برنامه‌نویسی: م. امین عسکری | <a href="https://AminAskariX.ir">AminAskariX.ir</a></span></footer></body></html>';
}
function guideList(lang){return guides.filter(g=>g.lang===lang).map(g=>'<article class="guide" data-guide="'+esc(g.name)+'"><h3>'+link(g.url,g.title)+'</h3></article>').join('');}
function home(lang){
 const w=words[lang],other=lang==='fa'?'index.html':'fa.html';
 const body='<section class="hero"><div><p class="eyebrow">FARSISPEC / ENGINEERING</p><h1>'+esc(w.hero)+'</h1><p>'+esc(w.intro)+'</p><div class="actions"><a class="primary" href="README.'+lang+'.html">'+esc(w.start)+'</a>'+link(repo,w.source)+'</div></div><img src="mark.svg" width="145" height="145" alt=""></section><section class="panel"><h2>'+esc(w.try)+'</h2><p class="muted">'+esc(w.sample)+'</p><div class="demo-tabs"><button id="broken" type="button" aria-pressed="true">'+esc(w.broken)+'</button><button id="fixed" type="button" aria-pressed="false">'+esc(w.fixed)+'</button></div><div id="demo-metrics" class="metrics" aria-live="polite"></div><div id="demo-issues"></div><p class="muted">'+esc(w.limits)+'</p></section><section id="guides"><h2>'+esc(w.all)+'</h2><label for="search">'+esc(w.search)+'</label><input id="search" type="search" autocomplete="off"><p id="search-count" role="status"></p><div class="guide-grid">'+guideList(lang)+'</div></section><section class="panel"><h2>'+esc(w.rules)+'</h2><details><summary>'+esc(w.rules)+'</summary><div id="rules"></div></details></section>';
 return shell(lang,'FarsiSpec',body,other,lang==='fa'?'fa.html':'index.html',w.intro);
}
function rewrite(html,lang){
 return html.replace(/\b(href|src)="([^"]*)"/g,(all,attr,url)=>{
  if(url.startsWith('#')||/^https?:\/\//i.test(url)||url.startsWith('assets/'))return all;
  if(url==='../README.md')return attr+'="'+(lang==='fa'?'fa.html':'index.html')+'"';
  const [path,fragment]=url.split('#');
  const simple=path.replace(/^\.\//,'');
  if(guideNames.has(simple))return attr+'="'+esc(simple.replace(/\.md$/,'.html')+(fragment?'#'+fragment:''))+'"';
  if(path==='ROADMAP.md')return attr+'="'+repo+'/blob/main/docs/ROADMAP.md"';
  if(path.startsWith('../'))return attr+'="'+repo+'/blob/main/'+esc(path.slice(3))+'"';
  return all;
 });
}
await rm(dist,{recursive:true,force:true});await mkdir(dist,{recursive:true});
await cp(join(docs,'assets'),join(dist,'assets'),{recursive:true});
for(const f of ['style.css','app.js','mark.svg'])await cp(join(site,f),join(dist,f));
for(const lang of ['en','fa'])await writeFile(join(dist,lang==='en'?'index.html':'fa.html'),home(lang));
for(const g of guides){
 const alt=g.name.replace(/\.(en|fa)\.md$/,g.lang==='en'?'.fa.md':'.en.md'),other=guideNames.has(alt)?alt.replace(/\.md$/,'.html'):g.lang==='en'?'fa.html':'index.html';
 const content=rewrite(marked.parse(g.md),g.lang);
 await writeFile(join(dist,g.url),shell(g.lang,g.title,'<div class="doc-layout"><aside class="panel"><h2>'+esc(words[g.lang].guides)+'</h2>'+guideList(g.lang)+'</aside><article class="panel doc">'+content+'</article></div>',other,g.url,guideDescription(g.md,words[g.lang].intro)));
}
const source={title:'Hello {name}',checkout:'Total: {amount}',settings:'Settings'},broken={title:'سلام',checkout:'مبلغ کل: {amount}'},fixed={title:'سلام {name}',checkout:'مبلغ کل: {amount}',settings:'تنظیمات'};
const make=target=>{const r=auditCatalog(source,target);r.issues=explainIssues(r.issues);return r;};
const data={guides:guides.map(({name,lang,title,url,md})=>({name,lang,title,url,text:md})),reports:{broken:make(broken),fixed:make(fixed)},rules:listRules(),words};
await writeFile(join(dist,'data.js'),'globalThis.FS_DOCS='+JSON.stringify(data).replace(/</g,'\\u003c')+';\n');
for(const [name,content] of Object.entries(seo.artifacts()))await writeFile(join(dist,name),content);
console.log('Built '+guides.length+' bilingual guides and 2 home pages in dist/docs');
