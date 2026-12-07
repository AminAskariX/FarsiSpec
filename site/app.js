const d=globalThis.FS_DOCS,lang=document.documentElement.lang,w=d.words[lang],$=id=>document.getElementById(id);
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);if(cls)n.className=cls;return n;}
let theme='system';try{theme=localStorage.getItem('fs-docs-theme')??'system';}catch{}
function apply(){if(theme==='system')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=theme;}
apply();$('theme').addEventListener('click',()=>{theme=({system:'light',light:'dark',dark:'system'})[theme]??'system';apply();try{localStorage.setItem('fs-docs-theme',theme);}catch{}});
if($('search')){
 const cards=[...document.querySelectorAll('[data-guide]')],guides=new Map(d.guides.map(g=>[g.name,g]));
 function filter(){const q=$('search').value.toLowerCase().trim();let count=0;for(const c of cards){const g=guides.get(c.dataset.guide);c.hidden=!((g.title+' '+g.text).toLowerCase().includes(q));if(!c.hidden)count++;}$('search-count').textContent=count?count+' / '+cards.length:w.no;}
 $('search').addEventListener('input',filter);filter();
 function sample(name){
  const r=d.reports[name];$('broken').setAttribute('aria-pressed',String(name==='broken'));$('fixed').setAttribute('aria-pressed',String(name==='fixed'));
  $('demo-metrics').replaceChildren();for(const [label,value] of [[w.errors,r.errors],[w.warnings,r.warnings]]){const m=el('div',undefined,'metric');m.append(el('span',label),el('strong',value));$('demo-metrics').append(m);}
  $('demo-issues').replaceChildren();for(const i of r.issues){const box=el('div',undefined,'issue');box.append(el('code',i.rule+' · '+i.path),el('p',lang==='fa'?i.guidance?.fixFa??i.message:i.guidance?.fix??i.message));$('demo-issues').append(box);}
 }
 $('broken').addEventListener('click',()=>sample('broken'));$('fixed').addEventListener('click',()=>sample('fixed'));sample('broken');
 for(const r of d.rules){const n=el('div',undefined,'issue');n.append(el('code',r.rule),el('p',lang==='fa'?r.fixFa:r.fix));$('rules').append(n);}
}
