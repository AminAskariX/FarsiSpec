// Conservative physical map: only unambiguous active PO entries with JSON-compatible
// quoted strings. Unsupported escapes or duplicate identities remain file-level.
import gettext from 'gettext-parser';
const pointer=k=>k.replace(/~/g,'~0').replace(/\//g,'~1');
export function poOffsets(text,offsets){
 const doc=gettext.po.parse(text,{validation:true});
 const header=Object.entries(doc.headers??{}).find(([k])=>k.toLowerCase()==='plural-forms')?.[1]??'';
 const oneSlot=/^\s*nplurals\s*=\s*1\s*;\s*plural\s*=\s*(?:0|\(\s*0\s*\))\s*;?\s*$/u.test(header);
 let entry=null,field=null,offset=0;
 const candidates=new Map(),ambiguous=new Set();
 const flush=()=>{
  if(entry&&!entry.invalid&&entry.msgid?.text){
   const ctx=entry.msgctxt?.text??'',id=entry.msgid.text;
   const parsed=doc.translations?.[ctx]?.[id];
   const p='/'+pointer(ctx)+'/'+pointer(id);
   if(parsed&&parsed.msgid===id&&(parsed.msgctxt??'')===ctx){
    if(candidates.has(p))ambiguous.add(p);
    else{
     const result=new Map();
     const plural=typeof parsed.msgid_plural==='string';
     for(const [key,value] of Object.entries(entry)){
      const m=/^msgstr(?:\[(\d+)\])?$/.exec(key);if(!m)continue;
      const slot=Number(m[1]??0);
      if(parsed.msgstr[slot]!==value.text)continue;
      result.set(plural?p+'/'+slot:p,value.offset);
      if(plural&&oneSlot&&slot===0)result.set(p+'/1',value.offset);
     }
     if(result.size)candidates.set(p,result);
    }
   }
  }
  entry=null;field=null;
 };
 for(const line of text.match(/[^\r\n]*(?:\r\n|\r|\n|$)/g)??[]){
  if(!line)continue;
  const raw=line.replace(/[\r\n]+$/,'');
  if(!raw.trim()){flush();offset+=line.length;continue;}
  if(/^\s*#/.test(raw)){if(entry?.msgstr||entry?.['msgstr[0]'])flush();field=null;offset+=line.length;continue;}
  const m=/^(\s*)(msgctxt|msgid_plural|msgid|msgstr(?:\[\d+\])?)\s+(".*")\s*$/.exec(raw);
  if(m){
   if(m[2]==='msgctxt'&&entry?.msgid||m[2]==='msgid'&&entry?.msgid)flush();
   entry??={};field=m[2];
   try{if(entry[field])entry.invalid=true;entry[field]={text:JSON.parse(m[3]),offset:offset+m[1].length};}catch{entry.invalid=true;}
  }else if(/^\s*"/.test(raw)&&entry&&field){try{entry[field].text+=JSON.parse(raw.trim());}catch{entry.invalid=true;}}
  else if(entry)entry.invalid=true;
  offset+=line.length;
 }
 flush();
 for(const [key,values] of candidates)if(!ambiguous.has(key))for(const [p,o] of values)offsets.set(p,o);
}
