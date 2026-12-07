import gettext from 'gettext-parser';
import {SaxesParser} from 'saxes';
import {encodeInlineCode} from './xliff-codes.js';
const map=()=>Object.create(null);
function put(obj,k,v){if(Object.hasOwn(obj,k))throw Error('Duplicate catalog key: '+k);obj[k]=v;}
export function readPo(text,role){
 const doc=gettext.po.parse(text,{validation:true});
 const out=map();
 const header=Object.entries(doc.headers??{}).find(([k])=>k.toLowerCase()==='plural-forms')?.[1]??'';
 const oneSlot=/^\s*nplurals\s*=\s*1\s*;\s*plural\s*=\s*(?:0|\(\s*0\s*\))\s*;?\s*$/u.test(header);
 for(const [context,entries] of Object.entries(doc.translations??{})){
  const group=map();
  for(const entry of Object.values(entries)){
   if(!entry.msgid)continue;
   const fuzzy=(entry.comments?.flag??'').split(',').some(s=>s.trim()==='fuzzy');
   const plural=typeof entry.msgid_plural==='string';
   const slots=plural?2:1;
   if(role==='target'&&entry.msgstr.length>slots)throw Error('Unsupported PO plural count for '+entry.msgid);
   if(role==='source')put(group,entry.msgid,plural?[entry.msgid,entry.msgid_plural]:entry.msgid);
   else {
    // A declared single translation is checked against BOTH source branches.
    const values=Array.from({length:slots},(_,i)=>fuzzy?'':entry.msgstr[plural&&oneSlot?0:i]??'');
    put(group,entry.msgid,plural?values:values[0]);
   }
  }
  if(Object.keys(group).length)put(out,context,group);
 }
 return out;
}
export function readXliff(text,role,offsets){
 const out=map(),stack=[],codes=[];let version,namespace='',unit=null,segment=null,field=null,fileId='',nativeData=null,totalText=0;
 const files=new Set(),units=new Set();
 const parser=new SaxesParser({xmlns:true});
 const attr=(n,k)=>n.attributes[k]?.value;
 const pointer=k=>k.replace(/~/g,'~0').replace(/\//g,'~1');
 const fail=m=>{throw Error('XLIFF: '+m);};
 function addText(s){if(segment[field].length+s.length>1000000||totalText+s.length>10000000)fail('normalized text limit exceeded');segment[field]+=s;totalText+=s.length;}
 function verifyPair(tag,n){
  if(!['sc','ec','bpt','ept'].includes(tag))return;
  const state=unit.pairs[field];
  if(attr(n,'isolated')==='yes')fail('isolated code unsupported');
  if(tag==='sc'||tag==='ec'){
   const key=tag==='sc'?attr(n,'id'):attr(n,'startRef');
   if(!key)fail('missing startRef');
   if(tag==='sc'){if(state.seen.has(key))fail('duplicate start code '+key);state.seen.add(key);state.open.add(key);}
   else if(!state.open.delete(key))fail('unresolved or repeated end code '+key);
  }else{
   const rid=attr(n,'rid');
   if(rid){if(tag==='bpt'){if(state.seen.has(rid))fail('duplicate pair reference '+rid);state.seen.add(rid);state.open.add(rid);}else if(!state.open.delete(rid))fail('unresolved pair reference '+rid);}
   else if(tag==='bpt')state.implicit++;
   else if(state.implicit===0)fail('unpaired native end code');else state.implicit--;
  }
 }
 function marker(v){const raw=JSON.stringify(v);if(raw.length>250000)fail('inline code limit exceeded');return encodeInlineCode(v);}
 parser.on('doctype',()=>fail('DTD forbidden'));
 parser.on('error',e=>{throw e;});
 parser.on('opentag',n=>{
  const tag=n.local;stack.push(tag);
  if(stack.length>100)fail('nesting limit');
  if(nativeData)fail('nested originalData unsupported');
  if(field){
   const paired=version==='1.2'?tag==='g':tag==='pc';
   const single=version==='1.2'?['x','ph','bpt','ept','it'].includes(tag):['ph','sc','ec'].includes(tag);
   const native=version==='1.2'&&['ph','bpt','ept','it'].includes(tag);
   if((!paired&&!single)||!attr(n,'id')||codes.some(c=>c.single))fail('unsupported inline XML code or missing id');
   if(n.uri!==namespace)fail('foreign inline namespace');
   if(attr(n,'copyOf')!==undefined)fail('copyOf references unsupported');
   verifyPair(tag,n);
   const attrs=Object.values(n.attributes).filter(a=>a.uri!=='http://www.w3.org/2000/xmlns/').map(a=>[a.uri??'',a.local??a.name,a.value]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b),'en'));
   const refs=[];
   for(const a of ['dataRef','dataRefStart','dataRefEnd'])if(attr(n,a)!==undefined){const ref=attr(n,a);if(!unit.data.has(ref))fail('unresolved originalData reference '+ref);refs.push([a,unit.data.get(ref)]);}
   const code={tag,attrs,single,native,body:'',refs};codes.push(code);
   if(!single)addText(marker(['open',tag,attrs,refs]));return;
  }
  if(stack.length===1){if(tag!=='xliff')fail('expected xliff root');version=attr(n,'version');if(!['1.2','2.0','2.1'].includes(version))fail('unsupported version');namespace=n.uri;if(namespace&&namespace!=='urn:oasis:names:tc:xliff:document:'+(version==='1.2'?'1.2':'2.0'))fail('unexpected document namespace');}
  if(['file','unit','trans-unit','segment','source','target','originalData','data'].includes(tag)&&n.uri!==namespace)fail('foreign structural namespace');
  if(tag==='file'){if(stack.length!==2||fileId)fail('nested file');fileId=attr(n,'id')??attr(n,'original')??'';if(!fileId||files.has(fileId))fail('missing or duplicate file identifier');files.add(fileId);units.clear();}
  if(tag==='trans-unit'||tag==='unit'){
   if(unit||!fileId||tag!==(version==='1.2'?'trans-unit':'unit')||!stack.slice(2,-1).every(t=>['body','group'].includes(t)))fail('unit outside supported hierarchy');
   const id=attr(n,'id');if(!id||units.has(id))fail('missing or duplicate unit identifier');units.add(id);
   const pairState=()=>({open:new Set(),seen:new Set(),implicit:0});
   unit={id,segments:0,data:new Map(),pairs:{source:pairState(),target:pairState()}};
   if(tag==='trans-unit')segment={id:'',source:null,target:null};
  }
  if(tag==='data'&&stack.at(-2)==='originalData'){
   if(!unit||version==='1.2'||!attr(n,'id')||unit.data.has(attr(n,'id')))fail('invalid originalData');
   nativeData={id:attr(n,'id'),text:'',attrs:Object.values(n.attributes).filter(a=>a.local!=='id'&&a.uri!=='http://www.w3.org/2000/xmlns/').map(a=>[a.uri??'',a.local,a.value]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b),'en'))};return;
  }
  if(tag==='segment'){if(version==='1.2'||!unit||segment||stack.at(-2)!=='unit')fail('invalid segment');segment={id:attr(n,'id')??String(unit.segments),source:null,target:null,state:attr(n,'state')};}
  if(tag==='source'||tag==='target'){if(!segment||stack.at(-2)!==(version==='1.2'?'trans-unit':'segment'))fail('source/target outside segment');if(segment[tag]!==null)fail('duplicate '+tag);field=tag;segment[tag]='';if(tag==='target'){segment.targetOffset=text.lastIndexOf('<',parser.position-1);if(version==='1.2')segment.state=attr(n,'state');}}
  if(tag==='ignorable'||tag==='alt-trans')fail('alternative/ignorable segments unsupported');
 });
 const append=s=>{
  if(nativeData){if(nativeData.text.length+s.length>100000)fail('originalData size limit exceeded');nativeData.text+=s;return;}
  if(!field)return;
  if(s.includes('⟦FSX:'))fail('reserved inline marker in literal text');
  if(codes.at(-1)?.single){const c=codes.at(-1);if(c.native){if(c.body.length+s.length>100000)fail('native code size limit exceeded');c.body+=s;}else if(s.trim())fail('inline native code body unsupported');return;}
  addText(s);
 };
 parser.on('text',append);parser.on('cdata',append);
 function finish(){
  if(!unit||!segment||segment.source===null)fail('missing source');
  const k=JSON.stringify([fileId,unit.id,segment.id]);
  const pending=['initial','new','needs-translation'].includes(segment.state);
  put(out,k,role==='source'?segment.source:pending?'':segment.target??'');if(offsets&&segment.targetOffset>=0)offsets.set('/'+pointer(k),segment.targetOffset);unit.segments++;segment=null;
 }
 parser.on('closetag',n=>{
  const tag=n.local;
  if(nativeData){if(tag!=='data')fail('invalid originalData');unit.data.set(nativeData.id,[nativeData.attrs,nativeData.text]);nativeData=null;stack.pop();return;}
  if(field&&codes.length){
   const c=codes.pop();if(c.tag!==tag)fail('invalid inline nesting');
   if(c.single)addText(marker(c.native?['native',c.tag,c.attrs,c.body,c.refs]:['single',c.tag,c.attrs,c.refs]));
   else addText(marker(['close',c.tag,c.attrs,c.refs]));
   stack.pop();return;
  }
  if(field===tag)field=null;
  if(tag==='segment'||tag==='trans-unit')finish();
  if(tag==='unit'||tag==='trans-unit'){if(!unit?.segments)fail('unit without segments');for(const s of Object.values(unit.pairs))if(s.open.size||s.implicit)fail('unclosed inline pair');unit=null;}
  if(tag==='file')fileId='';
  stack.pop();
 });
 parser.write(text).close();if(!version||!Object.keys(out).length)fail('no supported translation segments');return out;
}
// Restricted PHP grammar: return [string => string|array] or array(...).
// No eval, include, interpolation, calls or expressions.
export function readPhp(text,offsets){
 const pointer=k=>k.replace(/~/g,'~0').replace(/\//g,'~1');
 let i=0;
 const fail=()=>{throw Error('Unsupported PHP catalog syntax at offset '+i);};
 function ws(){while(i<text.length){const m=/^(?:\s+|\/\/[^\r\n]*|#[^\r\n]*|\/\*[\s\S]*?\*\/)/.exec(text.slice(i));if(!m)break;i+=m[0].length;}}
 function eat(s){ws();if(text.startsWith(s,i)){i+=s.length;return true;}return false;}
 function need(s){if(!eat(s))fail();}
 function str(){
  ws();const q=text[i++];if(q!=="'"&&q!=='"')fail();let out='';
  while(i<text.length){
   const c=text[i++];if(c===q)return out;
   if(q==='"'&&c==='$')fail();
   if(c!=='\\'){out+=c;continue;}
   const n=text[i++];if(n===undefined)fail();
   if(q==="'"){out+=n==="'"||n==='\\'?n:'\\'+n;}
   else {const escapes={n:'\n',r:'\r',t:'\t','\\':'\\','"':'"','$':'$'};if(!Object.hasOwn(escapes,n))fail();out+=escapes[n];}
  }
  fail();
 }
 function value(depth,path=''){
  if(depth>100)fail();ws();
  let end;
  if(eat('['))end=']';else if(eat('array')){need('(');end=')';}else return str();
  const out=map();if(eat(end))return out;
  while(true){ws();const offset=i,k=str(),child=path+'/'+pointer(k);if(offsets)offsets.set(child,offset);need('=>');put(out,k,value(depth+1,child));if(eat(end))return out;need(',');if(eat(end))return out;}
 }
 need('<?php');need('return');const result=value(0);need(';');eat('?>');ws();if(i!==text.length||typeof result==='string')fail();return result;
}
