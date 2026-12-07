// Canonical technical markers preserve order, nesting, attributes and multiplicity.
export function encodeInlineCode(value){return '⟦FSX:'+Buffer.from(JSON.stringify(value),'utf8').toString('base64url')+'⟧';}
export function auditXliffCodes(source,target,path){
 const tokens=s=>[...s.matchAll(/⟦FSX:([A-Za-z0-9_-]+)⟧/gu)].map(m=>m[1]);
 const a=tokens(source),b=tokens(target);
 if(JSON.stringify(a)===JSON.stringify(b))return [];
 const decode=xs=>xs.map(s=>{try{return JSON.parse(Buffer.from(s,'base64url').toString('utf8'));}catch{return s;}});
 return [{rule:'xliff.inline',severity:'error',path,message:'XLIFF inline code order, structure or technical attributes differ.',expected:decode(a),actual:decode(b)}];
}
