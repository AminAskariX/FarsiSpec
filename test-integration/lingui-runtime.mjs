import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {setupI18n} from '@lingui/core';
import {I18nProvider,Trans} from '@lingui/react';
import {compileMessage} from '@lingui/message-utils/compileMessage';
import {chromium} from 'playwright';
import {parseCatalog,auditIcu,inspectPage,inspectScenario,normalizeSearch} from '../src/index.js';
const root='https://raw.githubusercontent.com/henrygd/beszel/4c8b62b42ead4f6440a16eaca4c0d97d13ebf0a2/internal/site/src/locales/';
const load=async lang=>{
 const r=await fetch(root+lang+'/'+lang+'.po',{redirect:'error',signal:AbortSignal.timeout(20000)});
 assert.equal(r.status,200);return parseCatalog(await r.text(),'po',{role:lang==='en'?'source':'target'});
};
const [en,fa]=await Promise.all([load('en'),load('fa')]);
const cases=[
 {prefix:'Expires within <0>',variable:'value'},
 {prefix:'For <0>{min}</0>',variable:'min'}
];
const messages={},items=[];
for(const [i,c] of cases.entries()){
 const matches=Object.entries(en).flatMap(([ctx,group])=>Object.keys(group).filter(k=>k.startsWith(c.prefix)).map(k=>({ctx,k})));
 assert.equal(matches.length,1,'Expected one pinned message');
 const {ctx,k}=matches[0],target=fa[ctx][k];
 assert.equal(typeof target,'string');assert.ok(target.trim());
 assert.deepEqual(auditIcu(k,target,'',{numericTags:true}),[]);
 const id='case'+i;messages[id]=compileMessage(target);items.push({...c,id});
}
const i18n=setupI18n({locale:'fa',messages:{fa:messages}});
const browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:360,height:800}});
 let rendered=0;
 for(const n of [0,1,2,12]){
  const body=renderToStaticMarkup(React.createElement(I18nProvider,{i18n},React.createElement('main',null,
   ...items.map(c=>React.createElement('p',{id:c.id,key:c.id},React.createElement(Trans,{id:c.id,values:{[c.variable]:n},components:{0:React.createElement('strong')}}))))));
  await page.setContent('<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><title>Lingui runtime fixture</title><style>body{font:16px system-ui}main{overflow-wrap:anywhere}</style>'+body+'</html>');
  assert.equal((await inspectPage(page)).issues.length,0);
  for(const c of items){
   const el=page.locator('#'+c.id);
   assert.equal(await el.locator('strong').count(),1);
   const text=await el.textContent();assert.match(text,/[\u0600-\u06ff]/u);
   assert.ok(!text.includes('{')&&!text.includes('<0>'));
   assert.ok(normalizeSearch(await el.locator('strong').textContent()).includes(String(n)));
   const r=await inspectScenario(page,{id:c.id,steps:[{action:'expectVisible',selector:'#'+c.id+' strong'},{action:'expectDirection',selector:'#'+c.id,value:'rtl'}]});
   assert.equal(r.issues.length,0);rendered++;
  }
 }
 console.log(JSON.stringify({repo:'henrygd/beszel',commit:'4c8b62b42ead4f6440a16eaca4c0d97d13ebf0a2',messages:items.length,rendered,values:[0,1,2,12],runtime:'Lingui 5.4.1 + React 19.1.2 + Chromium'}));
}finally{await browser.close();}
