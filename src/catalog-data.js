// Public API inputs must be bounded data, not executable getters, exotic objects or cycles.
export function validateCatalogData(root){
 if(!root||typeof root!=='object')throw Error('Catalog root must be an object or array');
 let count=0,chars=0;const ancestors=new Set();
 function visit(v,depth){
  if(++count>500000||depth>100)throw Error('Catalog exceeds node or nesting limit');
  if(typeof v==='string'){chars+=v.length;if(chars>10000000)throw Error('Catalog exceeds text limit');return;}
  if(v===null||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v))return;
  if(!v||typeof v!=='object'||ancestors.has(v)||(!Array.isArray(v)&&![Object.prototype,null].includes(Object.getPrototypeOf(v))))throw Error('Catalog must contain acyclic JSON data');
  ancestors.add(v);
  try{
   if(Array.isArray(v)&&v.length>500000)throw Error('Catalog array exceeds limit');
   for(const k of Object.keys(v)){
    if(['__proto__','constructor','prototype'].includes(k))throw Error('Unsafe catalog key: '+k);
    const d=Object.getOwnPropertyDescriptor(v,k);
    if(!d||!Object.hasOwn(d,'value'))throw Error('Catalog accessors are not supported');
    if(Array.isArray(v)&&(!/^(?:0|[1-9]\d*)$/.test(k)||Number(k)>=v.length))throw Error('Catalog array has non-index keys');
    chars+=k.length;if(chars>10000000)throw Error('Catalog exceeds text limit');
    visit(d.value,depth+1);
   }
   if(Array.isArray(v)&&Object.keys(v).length!==v.length)throw Error('Sparse catalog arrays are not supported');
  }finally{ancestors.delete(v);}
 }
 visit(root,0);return root;
}
