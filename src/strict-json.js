// JSON.parse validates syntax; this bounded scanner rejects duplicate decoded keys.
export function parseStrictJson(text){
 const value=JSON.parse(text);
 let i=0;
 const ws=()=>{while(i<text.length&&/[\x20\t\r\n]/.test(text[i]))i++;};
 function string(){ws();const start=i++;while(i<text.length){const c=text[i++];if(c==='\\')i++;else if(c==='"')return JSON.parse(text.slice(start,i));}throw Error('Invalid JSON string');}
 function scan(depth){
  if(depth>100)throw Error('JSON nesting exceeds 100');
  ws();const c=text[i];
  if(c==='{'){i++;ws();if(text[i]==='}'){i++;return;}const keys=new Set();while(true){const k=string();if(keys.has(k))throw Error('Duplicate JSON key: '+k);keys.add(k);ws();i++;scan(depth+1);ws();if(text[i++]==='}')return;}}
  if(c==='['){i++;ws();if(text[i]===']'){i++;return;}while(true){scan(depth+1);ws();if(text[i++]===']')return;}}
  if(c==='"'){string();return;}
  while(i<text.length&&!/[\s,\]}]/.test(text[i]))i++;
 }
 scan(0);return value;
}
