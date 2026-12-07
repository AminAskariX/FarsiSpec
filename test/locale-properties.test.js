import test from 'node:test';
import assert from 'node:assert/strict';
import {parseJalaliCivil,normalizeSearch,roundToman} from '../src/index.js';
test('Jalali modern civil round trips across sampled leap and month boundaries',()=>{
 const f=new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn',{timeZone:'UTC',year:'numeric',month:'numeric',day:'numeric'});
 for(let year=2000;year<=2030;year+=3)for(const [month,day] of [[0,1],[2,19],[2,20],[2,21],[8,22],[11,31]]){
  const d=new Date(Date.UTC(year,month,day)),p=Object.fromEntries(f.formatToParts(d).map(x=>[x.type,x.value]));
  assert.equal(parseJalaliCivil([p.year,p.month,p.day].join('/')),d.toISOString().slice(0,10));
 }
});
test('exact rounding symmetry and floor/ceil bounds over signed values',()=>{
 for(let n=-100;n<=100;n++){
  assert.equal(BigInt(roundToman(String(n))),-BigInt(roundToman(String(-n))));
  const x=BigInt(n),f=BigInt(roundToman(String(n),'floor')),c=BigInt(roundToman(String(n),'ceil'));
  assert.ok(f*10n<=x&&c*10n>=x&&c-f<=1n);
 }
});
test('normalization is idempotent on representative mixed-script strings',()=>{
 for(const s of ['كِتاب ۱۲','يک‌بار',' SKU-٠٩ ','قهوهٔ تازه','می‌روم'])assert.equal(normalizeSearch(normalizeSearch(s)),normalizeSearch(s));
});
