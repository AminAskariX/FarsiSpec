import axe from 'axe-core';
const allowedTags=new Set(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']);
export async function inspectAccessibility(page,{tags=['wcag2a','wcag2aa','wcag21a','wcag21aa'],root}={}){
 if(!Array.isArray(tags)||!tags.length||tags.some(t=>!allowedTags.has(t))||(root!==undefined&&(typeof root!=='string'||!root.trim())))throw Error('Invalid accessibility scope');
 // A caller-supplied test page is required. No navigation or network access here.
 await page.addScriptTag({content:axe.source});
 const data=await page.evaluate(async ({tags,root})=>{
  if(root&&!document.querySelector(root))throw Error('Accessibility root not found');
  const r=await globalThis.axe.run(root??document,{runOnly:{type:'tag',values:tags},resultTypes:['violations','incomplete','passes','inapplicable']});
  return {violations:r.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,help:v.help,helpUrl:v.helpUrl,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})), incomplete:r.incomplete.map(v=>({id:v.id,help:v.help,nodes:v.nodes.length})),passes:r.passes.length,inapplicable:r.inapplicable.length};
 },{tags,root});
 const issues=data.violations.flatMap(v=>v.nodes.map(n=>({rule:'a11y.violation',severity:'error',path:JSON.stringify(n.target),branch:v.id,message:v.help,actual:{impact:v.impact,description:v.description,summary:n.summary,helpUrl:v.helpUrl}})));
 for(const v of data.incomplete)issues.push({rule:'a11y.review',severity:'warning',path:root??'html',branch:v.id,message:v.help,actual:{nodes:v.nodes}});
 return {issues,summary:{tags,root:root??'document',passedRules:data.passes,violatedRules:data.violations.length,manualReviewRules:data.incomplete.length,inapplicableRules:data.inapplicable}};
}
// Explicit contracts for dynamic identifiers embedded in RTL paragraphs.
export async function inspectMixedDirection(page,items){
 if(!Array.isArray(items)||!items.length||items.some(x=>!x||typeof x.selector!=='string'||!x.selector||!['ltr','rtl'].includes(x.direction)||(x.isolated!==undefined&&typeof x.isolated!=='boolean')||(x.language!==undefined&&(typeof x.language!=='string'||!x.language))))throw Error('Invalid mixed-direction contracts');
 const rows=await page.evaluate(items=>items.map(x=>{
  const nodes=document.querySelectorAll(x.selector);
  if(nodes.length!==1)return {count:nodes.length};
  const el=nodes[0],style=getComputedStyle(el);
  return {count:1,direction:style.direction,isolated:style.unicodeBidi==='isolate'||style.unicodeBidi==='isolate-override',language:el.closest('[lang]')?.getAttribute('lang')??''};
 }),items);
 const issues=[];
 items.forEach((x,i)=>{
  const r=rows[i],add=(rule,message,expected,actual)=>issues.push({rule,severity:'error',path:x.selector,message,expected,actual});
  if(r.count!==1){add('mixed.selector','Selector must identify exactly one element.',1,r.count);return;}
  if(r.direction!==x.direction)add('mixed.direction','Computed direction does not match the identifier contract.',x.direction,r.direction);
  if(x.isolated!==undefined&&r.isolated!==x.isolated)add('mixed.isolation','Bidi isolation differs from the explicit contract.',x.isolated,r.isolated);
  if(x.language){const l=r.language.toLowerCase(),w=x.language.toLowerCase();if(l!==w&&!l.startsWith(w+'-'))add('mixed.language','Effective language differs from the contract.',x.language,r.language);}
 });
 return {issues,checked:items.length};
}
