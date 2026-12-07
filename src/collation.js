import {normalizeSearch} from './locale-extended.js';
const collator=new Intl.Collator('fa-IR',{usage:'sort',numeric:true,sensitivity:'base'});
export function sortPersian(values){
 if(!Array.isArray(values)||values.length>100000||values.some(v=>typeof v!=='string'))throw Error('Expected bounded array of strings');
 return values.map((value,index)=>({value,index,key:normalizeSearch(value)})).sort((a,b)=>collator.compare(a.key,b.key)||a.index-b.index).map(x=>x.value);
}
export const collationCases=Object.freeze([
 {id:'sort.alphabet',operation:'sortPersian',input:Object.freeze(['گندم','پسته','بامداد','چای','ژاله']),expected:'["بامداد","پسته","چای","ژاله","گندم"]'},
 {id:'sort.numeric',operation:'sortPersian',input:Object.freeze(['کالا ۱۲','کالا ۲','کالا ۱']),expected:'["کالا ۱","کالا ۲","کالا ۱۲"]'},
 {id:'sort.stable',operation:'sortPersian',input:Object.freeze(['كتاب','کتاب','آب']),expected:'["آب","كتاب","کتاب"]'}
].map(Object.freeze));
