// Explicit, opt-in application policies. Do not silently normalize display text.
const ascii=s=>String(s).replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)-(c>='۰'?0x6f0:0x660)));
export function normalizeSearch(s){return ascii(s).normalize('NFC').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u064b-\u065f\u0670\u0640]/gu,'').replace(/[\u200c\s]+/gu,' ').trim().toLowerCase();}
export function roundToman(input,mode='half-away'){
 if(!/^-?\d+$/.test(input)||!['half-away','floor','ceil','truncate'].includes(mode))throw Error('Invalid exact rial or rounding mode');
 const n=BigInt(input),q=n/10n,r=n%10n;
 if(mode==='floor')return String(q-(r<0n?1n:0n));
 if(mode==='ceil')return String(q+(r>0n?1n:0n));
 if(mode==='half-away')return String(q+(r>=5n?1n:r<=-5n?-1n:0n));
 return String(q);
}
const fmt=new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn',{timeZone:'UTC',year:'numeric',month:'numeric',day:'numeric'});
function parts(d){const p=Object.fromEntries(fmt.formatToParts(d).map(x=>[x.type,x.value]));return [Number(p.year),Number(p.month),Number(p.day)];}
// Reference search constrained to modern years; UTC civil date, not instant conversion.
export function parseJalaliCivil(input){
 const m=/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/.exec(ascii(input));
 if(!m)return 'invalid';
 const [y,mo,d]=m.slice(1).map(Number);
 if(y<1300||y>1499||mo<1||mo>12||d<1||d>31)return 'invalid';
 // Binary search over the bounded Gregorian day interval. Calendar tuples are monotonic.
 let lo=Date.UTC(y+621,2,18)/86400000,hi=Date.UTC(y+622,2,23)/86400000;
 while(lo<=hi){
  const mid=Math.floor((lo+hi)/2),date=new Date(mid*86400000),p=parts(date);
  const cmp=p[0]-y||p[1]-mo||p[2]-d;
  if(cmp===0)return date.toISOString().slice(0,10);
  if(cmp<0)lo=mid+1;else hi=mid-1;
 }
 return 'invalid';
}
export const extendedContractCases=Object.freeze([
 {id:'search.arabic-letters',operation:'normalizeSearch',input:'  كِتاب  يک ',expected:'کتاب یک'},
 {id:'search.half-space',operation:'normalizeSearch',input:'می‌روم ۱۲',expected:'می روم 12'},
 {id:'search.latin',operation:'normalizeSearch',input:'  SKU-٠٩ ',expected:'sku-09'},
 {id:'money.round-positive',operation:'roundToman',input:'15',expected:'2'},
 {id:'money.round-negative',operation:'roundToman',input:'-15',expected:'-2'},
 {id:'money.round-below',operation:'roundToman',input:'14',expected:'1'},
 {id:'money.round-large',operation:'roundToman',input:'90071992547409935',expected:'9007199254740994'},
 {id:'calendar.parse-nowruz',operation:'parseJalaliCivil',input:'1403/1/1',expected:'2024-03-20'},
 {id:'calendar.parse-leap',operation:'parseJalaliCivil',input:'۱۴۰۳/۱۲/۳۰',expected:'2025-03-20'},
 {id:'calendar.parse-invalid',operation:'parseJalaliCivil',input:'1402/12/30',expected:'invalid'},
 {id:'calendar.parse-month',operation:'parseJalaliCivil',input:'1403/13/1',expected:'invalid'}
].map(Object.freeze));
