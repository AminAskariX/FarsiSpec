const $=id=>document.getElementById(id);
const words={
 en:{artifacts:'Retained local artifacts (may contain sensitive data)',projectFile:'Project bundle JSON',projectImport:'Open and re-audit project',projectExport:'Export complete project',projectPrivacy:'Project exports include raw translation files and policy.',suiteRun:'Configured browser suite',suiteHint:'Runs the trusted local suite selected at startup. Use only a test application.',runSuite:'Run browser suite',artifact:'SARIF repository path',importReport:'Import report JSON',import:'Open report',suite:'Browser suite',visual:'Visual comparison',visualHint:'Select two PNG screenshots from equivalent browser states. Images stay local.',before:'Baseline PNG',after:'Current PNG',tolerance:'Channel tolerance',threshold:'Maximum change (%)',visualRun:'Compare images',planned:'Planned',completed:'Completed',difference:'Difference',imported:'Imported report (not a fresh audit)',changed:'Changed pixels',dimensions:'Dimension mismatch',suppressed:'Reviewed suppressions',skip:'Skip to content',subtitle:'Persian localization engineering',local:'Local only',headline:'Find localization defects, not guesses.',intro:'Audit translation catalogs without reading Persian. Your files stay on this computer.',setup:'Audit setup',project:'Project name',source:'Source catalog',target:'Persian catalog',config:'Policy (optional JSON)',save:'Keep this report in local history',privacy:'History is optional and may contain translation text. Clear it on shared computers.',run:'Run audit',demo:'Try sample',history:'Local projects',historyLabel:'Saved reports',open:'Open',compare:'Compare with current',delete:'Delete',clear:'Clear local history',results:'Audit results',limits:'Coverage is technical scope, not linguistic accuracy. Review meaning with a native speaker.',pseudo:'Pseudo catalog',delta:'Version comparison',issues:'Diagnostics',search:'Search',severity:'Severity',all:'All',errors:'Errors',warnings:'Warnings',empty:'Run an audit to see diagnostics.',more:'Show more',footer:'Local workspace · no external services',coverage:'Scope coverage',clean:'Clean strings',excluded:'Excluded',checked:'Checked strings',fix:'How to fix',expected:'Expected',actual:'Actual',introduced:'Introduced',persisting:'Persisting',resolved:'Resolved',running:'Running…',done:'Audit complete',select:'Select both files.',nohistory:'Select a saved report.',nosource:'Load source file again for pseudo output.',historyFull:'History could not be saved. Export the report instead.',theme:'Theme',system:'System',light:'Light',dark:'Dark',none:'No matching diagnostics.',confirmClear:'Clear all saved reports?',confirmDelete:'Delete selected report?',saved:'Saved locally'},
 fa:{artifacts:'خروجی‌های محلی نگهداری‌شده (ممکن است حاوی داده حساس باشند)',projectFile:'بسته JSON پروژه',projectImport:'بازکردن و ممیزی مجدد پروژه',projectExport:'خروجی کامل پروژه',projectPrivacy:'خروجی پروژه شامل فایل‌های خام ترجمه و سیاست است.',suiteRun:'مجموعه آزمون مرورگر تنظیم‌شده',suiteHint:'مجموعه آزمون محلی مورد اعتماد که هنگام اجرا انتخاب شده است. فقط روی برنامه آزمایشی استفاده کنید.',runSuite:'اجرای آزمون مرورگر',artifact:'مسیر فایل در مخزن برای SARIF',importReport:'ورود گزارش JSON',import:'بازکردن گزارش',suite:'مجموعه آزمون مرورگر',visual:'مقایسه تصویری',visualHint:'دو تصویر PNG از وضعیت یکسان مرورگر انتخاب کنید. تصاویر محلی می‌مانند.',before:'تصویر مبنا',after:'تصویر فعلی',tolerance:'تلرانس کانال',threshold:'حداکثر تغییر (%)',visualRun:'مقایسه تصاویر',planned:'برنامه‌ریزی‌شده',completed:'تکمیل‌شده',difference:'اختلاف',imported:'گزارش واردشده (نه ممیزی تازه)',changed:'پیکسل‌های تغییرکرده',dimensions:'اختلاف ابعاد',suppressed:'استثناهای بازبینی‌شده',skip:'رفتن به محتوا',subtitle:'مهندسی بومی‌سازی فارسی',local:'فقط محلی',headline:'خطاهای بومی‌سازی را دقیق پیدا کنید.',intro:'بدون نیاز به خواندن فارسی، فایل‌ها را ممیزی کنید. داده‌ها روی رایانه شما می‌مانند.',setup:'تنظیمات ممیزی',project:'نام پروژه',source:'فایل زبان مبدا',target:'فایل فارسی',config:'سیاست اختیاری JSON',save:'نگهداری گزارش در تاریخچه محلی',privacy:'تاریخچه اختیاری است و ممکن است حاوی متن ترجمه باشد. در رایانه مشترک آن را پاک کنید.',run:'اجرای ممیزی',demo:'نمونه آزمایشی',history:'پروژه‌های محلی',historyLabel:'گزارش‌های ذخیره‌شده',open:'باز کردن',compare:'مقایسه با گزارش فعلی',delete:'حذف',clear:'پاک‌کردن تاریخچه',results:'نتایج ممیزی',limits:'پوشش فنی معیار کیفیت معنایی نیست. معنی را با بازبین فارسی‌زبان بررسی کنید.',pseudo:'فایل شبه‌بومی‌سازی',delta:'مقایسه نسخه‌ها',issues:'ایرادات',search:'جستجو',severity:'شدت',all:'همه',errors:'خطاها',warnings:'هشدارها',empty:'برای مشاهده ایرادات ممیزی را اجرا کنید.',more:'نمایش بیشتر',footer:'محیط محلی · بدون سرویس خارجی',coverage:'پوشش محدوده',clean:'رشته‌های بدون ایراد',excluded:'مستثنا',checked:'رشته‌های بررسی‌شده',fix:'روش اصلاح',expected:'مورد انتظار',actual:'واقعی',introduced:'جدید',persisting:'باقیمانده',resolved:'رفع‌شده',running:'در حال اجرا…',done:'ممیزی کامل شد',select:'هر دو فایل را انتخاب کنید.',nohistory:'گزارش ذخیره‌شده را انتخاب کنید.',nosource:'برای شبه‌بومی‌سازی فایل مبدا را دوباره بارگذاری کنید.',historyFull:'ذخیره تاریخچه ممکن نشد؛ گزارش را دانلود کنید.',theme:'پوسته',system:'سیستم',light:'روشن',dark:'تیره',none:'ایراد مطابق فیلتر وجود ندارد.',confirmClear:'تمام گزارش‌های ذخیره‌شده حذف شوند؟',confirmDelete:'گزارش انتخاب‌شده حذف شود؟',saved:'محلی ذخیره شد'}
};
const store='farsispec.studio.history.v1';
let lang='en',theme='system',current=null,sourceData=null,targetData=null,policy={},limit=50,busy=false,delta=null;
function readHistory(){try{const x=JSON.parse(localStorage.getItem(store)||'[]');return Array.isArray(x)?x.filter(r=>r&&typeof r.id==='string'&&typeof r.project==='string'&&r.report?.schemaVersion===1&&Array.isArray(r.report.issues)):[];}catch{return [];}}
let history=readHistory();
const t=k=>words[lang][k]??k;
const safe=v=>String(v??'').replace(/[\u061c\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/gu,c=>'\\u'+c.charCodeAt(0).toString(16).toUpperCase().padStart(4,'0'));
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=safe(text);if(cls)n.className=cls;return n;}
function status(text,error=false){$('status').textContent=text;$('status').className=error?'error':'';}
function refreshHistory(){const selected=$('history').value;$('history').replaceChildren(new Option('—',''));for(const r of history)$('history').append(new Option(safe(r.project+' · '+new Date(r.date).toLocaleString(lang==='fa'?'fa-IR':'en-US')),r.id));if(history.some(r=>r.id===selected))$('history').value=selected;}
function writeHistory(next){try{localStorage.setItem(store,JSON.stringify(next));history=next;refreshHistory();return true;}catch{status(t('historyFull'),true);return false;}}
function selected(){return history.find(r=>r.id===$('history').value);}
function metric(label,value,cls){const n=el('div',undefined,'metric');n.append(el('span',label),el('strong',value,cls));return n;}
function render(){
 $('project-export').disabled=busy||!sourceData||!targetData;$('suite-run').disabled=busy;
 $('suppressed').replaceChildren();$('suppressed-panel').hidden=!current?.suppressed?.length;
 for(const x of current?.suppressed??[]){const node=el('details',undefined,'issue');node.append(el('summary',x.issue.rule+' · '+x.issue.path),el('p',x.suppression.reason),el('code',x.suppression.expires));$('suppressed').append(node);}
 $('suite-panel').hidden=!current?.suite;$('suite-runs').replaceChildren();$('suite-metrics').replaceChildren();
 if(current?.suite){if(typeof current.suite.artifactDirectory==='string'){$('suite-runs').append(el('p',t('artifacts'),'hint'),el('code',current.suite.artifactDirectory));}$('suite-metrics').append(metric(t('planned'),current.suite.planned),metric(t('completed'),current.suite.completed));for(const r of current.suite.runs){const n=el('div',undefined,'issue');n.append(el('strong',r.id),el('p',r.engine+' · '+r.viewport+' · '+r.route+' · '+r.visual+(r.changedPercent!=null?' · '+r.changedPercent.toFixed(2)+'%':'')));$('suite-runs').append(n);}}
 $('metrics').replaceChildren();$('issues').replaceChildren();$('scope').textContent=current?.scope?safe(current.scope.source+' → '+current.scope.target):'';
 for(const id of ['json','html','sarif'])$(id).disabled=!current||busy;$('pseudo').disabled=!sourceData||busy;
 if(!current){$('issues').append(el('p',t('empty'),'hint'));$('count').textContent='';return;}
 const c=current.coverage??{};
 $('metrics').append(metric(t('errors'),current.errors,'error'),metric(t('warnings'),current.warnings,'warning'),metric(t('coverage'),c.coveragePercent==null?'—':c.coveragePercent+'%'),metric(t('clean'),c.cleanPercent==null?'—':c.cleanPercent+'%'),metric(t('checked'),c.checked??'—'),metric(t('excluded'),c.excluded??'—'));
 const q=$('query').value.toLowerCase(),s=$('severity').value;
 const found=current.issues.filter(i=>(!s||i.severity===s)&&JSON.stringify(i).toLowerCase().includes(q));
 $('count').textContent=found.length+' / '+current.issues.length;
 for(const i of found.slice(0,limit)){
  const a=el('article',undefined,'issue');const title=el('h3',i.guidance?.title??i.rule);title.lang='en';title.dir='ltr';
  a.append(el('strong',t(i.severity==='error'?'errors':'warnings'),i.severity),title);
  const code=el('code',i.rule+' · '+(i.path||'/')+(i.branch?' · '+i.branch:'')+(i.location?' · L'+i.location.line+':'+i.location.column:''));code.dir='ltr';a.append(code,el('p',i.message));
  const d=el('details');d.append(el('summary',t('fix')));
  const en=el('p',i.guidance?.fix??'Review this diagnostic.');en.lang='en';en.dir='ltr';const fa=el('p',i.guidance?.fixFa??'این گزارش را بررسی کنید.');fa.lang='fa';fa.dir='rtl';d.append(lang==='fa'?fa:en,lang==='fa'?en:fa);
  for(const k of ['expected','actual'])if(i[k]!==undefined){const pre=el('pre',typeof i[k]==='string'?i[k]:JSON.stringify(i[k],null,2));pre.dir='auto';d.append(el('strong',t(k)),pre);}
  a.append(d);$('issues').append(a);
 }
 if(!found.length)$('issues').append(el('p',t('none'),'hint'));
 $('more').hidden=found.length<=limit;
 $('delta-panel').hidden=!delta;
 if(delta)$('delta').replaceChildren(metric(t('introduced'),delta.introduced.length),metric(t('persisting'),delta.persisting.length),metric(t('resolved'),delta.resolved.length));
}
function localize(){document.documentElement.lang=lang;document.documentElement.dir=lang==='fa'?'rtl':'ltr';for(const n of document.querySelectorAll('[data-i]'))n.textContent=t(n.dataset.i);$('lang').textContent=lang==='en'?'فارسی':'English';$('lang').lang=lang==='en'?'fa':'en';$('theme').textContent=t('theme')+': '+t(theme);$('query').placeholder=t('search');refreshHistory();render();}
async function api(action,payload){
 const r=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json','X-FarsiSpec-Token':document.querySelector('meta[name=farsispec-token]').content},body:JSON.stringify(payload)});
 const j=await r.json();if(!r.ok)throw Error(j.error??'Request failed');return j.result;
}
async function file(input){const f=input.files[0];if(!f)return null;if(f.size>10*1024*1024)throw Error('File exceeds 10 MiB');return {name:f.name,text:await f.text()};}
async function task(fn){if(busy)return;busy=true;$('run').disabled=$('demo').disabled=true;render();status(t('running'));try{await fn();}catch(e){status(String(e.message),true);}finally{busy=false;$('run').disabled=$('demo').disabled=false;render();}}
async function audit(source,target,config){
 const r=await api('audit',{source,target,config});current=r;$('artifact').value=target.name;sourceData=source;targetData=target;policy=config;delta=null;limit=50;status(t('done'));
 if($('save').checked){const entry={id:crypto.randomUUID(),date:new Date().toISOString(),project:$('project').value.trim()||'Project',report:r};if(writeHistory([entry,...history].slice(0,20)))status(t('saved'));}
}
$('audit-form').addEventListener('submit',e=>{e.preventDefault();void task(async()=>{const source=await file($('source')),target=await file($('target')),cfg=await file($('config'));if(!source||!target)throw Error(t('select'));await audit(source,target,cfg?JSON.parse(cfg.text):{});});});
$('demo').addEventListener('click',()=>void task(()=>audit({name:'en.json',text:JSON.stringify({checkout:{total:'Total: {amount}',cart:'Cart'},profile:'Account',settings:'Settings'})},{name:'fa.json',text:JSON.stringify({checkout:{total:'مبلغ کل',cart:'کارت'},profile:'حساب كاربری'})},{glossary:[{id:'cart',source:'Cart',preferred:['سبد خرید'],forbidden:['کارت']}]})));
$('lang').addEventListener('click',()=>{lang=lang==='en'?'fa':'en';localize();});
$('theme').addEventListener('click',()=>{theme=({system:'light',light:'dark',dark:'system'})[theme];if(theme==='system')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=theme;localize();});
$('query').addEventListener('input',()=>{limit=50;render();});$('severity').addEventListener('change',()=>{limit=50;render();});$('more').addEventListener('click',()=>{limit+=50;render();});
$('open').addEventListener('click',()=>{if(busy)return;const r=selected();if(!r)return status(t('nohistory'),true);current=r.report;$('artifact').value=current.scope?.target??'locales/fa.json';sourceData=null;targetData=null;policy={};delta=null;limit=50;$('project').value=r.project;status(t('done'));render();});
$('compare').addEventListener('click',()=>void task(async()=>{const r=selected();if(!r||!current)throw Error(t('nohistory'));delta=await api('compare',{previous:r.report,current});status(t('done'));}));
$('delete').addEventListener('click',()=>{const r=selected();if(r&&confirm(t('confirmDelete')))writeHistory(history.filter(x=>x.id!==r.id));});
$('clear').addEventListener('click',()=>{if(confirm(t('confirmClear')))writeHistory([]);});
function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type})),a=el('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('json').addEventListener('click',()=>current&&download('farsispec.json',JSON.stringify(current,null,2),'application/json'));
$('html').addEventListener('click',()=>void task(async()=>{download('farsispec.'+lang+'.html',await api('html',{report:current,language:lang}),'text/html');status(t('done'));}));
$('sarif').addEventListener('click',()=>void task(async()=>{download('farsispec.sarif',JSON.stringify(await api('sarif',{report:current,artifact:$('artifact').value}),null,2),'application/json');status(t('done'));}));
$('pseudo').addEventListener('click',()=>void task(async()=>{if(!sourceData)throw Error(t('nosource'));download('fa-test.json',JSON.stringify(await api('pseudo',{source:sourceData,config:policy}),null,2),'application/json');status(t('done'));}));
$('import').addEventListener('click',()=>void task(async()=>{
 const f=await file($('import-report'));if(!f)throw Error('Select a report JSON');
 current=await api('import',{report:JSON.parse(f.text)});sourceData=null;targetData=null;policy={};delta=null;limit=50;
 $('artifact').value=current.scope?.target??'locales/fa.json';status(t('imported'));
 if($('save').checked)writeHistory([{id:crypto.randomUUID(),date:new Date().toISOString(),project:$('project').value.trim()||'Imported',report:current},...history].slice(0,20));
}));
async function png(input){
 const f=input.files[0];if(!f||f.size>7*1024*1024)throw Error('Select a PNG up to 7 MiB');
 const bytes=new Uint8Array(await f.arrayBuffer());let s='';
 for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));
 return btoa(s);
}
$('visual-run').addEventListener('click',async()=>{
 if(busy)return;busy=true;$('visual-run').disabled=true;$('visual-status').textContent=t('running');$('visual-images').replaceChildren();
 try{
  const before=await png($('before')),after=await png($('after'));
  const r=await api('visual',{before,after,options:{channelTolerance:Number($('tolerance').value),maxChangedPercent:Number($('threshold').value)}});
  $('visual-status').textContent=r.dimensionMismatch?t('dimensions'):t('changed')+': '+r.changedPercent.toFixed(3)+'% · '+(r.passed?'PASS':'FAIL');
  for(const [label,data] of [['before',before],['after',after],['difference',r.diff]])if(data){const box=el('figure');const img=el('img');img.alt=t(label);img.src='data:image/png;base64,'+data;box.append(img,el('figcaption',t(label)));$('visual-images').append(box);}
 }catch(e){$('visual-status').textContent=String(e.message);}
 finally{busy=false;$('visual-run').disabled=false;render();}
});
$('project-export').addEventListener('click',()=>{if(sourceData&&targetData)download('farsispec-project.json',JSON.stringify({kind:'farsispec-project',schemaVersion:1,name:$('project').value.trim()||'Project',source:sourceData,target:targetData,config:policy},null,2),'application/json');});
$('project-import').addEventListener('click',()=>void task(async()=>{
 const f=await file($('project-file'));if(!f)throw Error('Select project JSON');
 const {project,report}=await api('project',{project:JSON.parse(f.text)});
 current=report;sourceData=project.source;targetData=project.target;policy=project.config;$('project').value=project.name;$('artifact').value=project.target.name;delta=null;limit=50;status(t('done'));
}));
$('suite-controls').hidden=document.querySelector('meta[name=farsispec-suite]').content!=='true';
$('suite-run').addEventListener('click',()=>void task(async()=>{
 current=await api('browser',{});sourceData=null;targetData=null;policy={};delta=null;limit=50;status(t('done'));
}));
localize();
