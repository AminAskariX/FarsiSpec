import assert from 'node:assert/strict';
import jalaali from 'jalaali-js';
import {parseJalaliCivil,referenceAdapter} from '../src/index.js';
const fmt=new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn',{timeZone:'UTC',year:'numeric',month:'numeric',day:'numeric'});
const iso=(gy,gm,gd)=>new Date(Date.UTC(gy,gm-1,gd)).toISOString().slice(0,10);
let days=0,inverse=0,invalid=0;
for(let jy=1300;jy<=1499;jy++){
 for(let jm=1;jm<=12;jm++){
  const last=jalaali.jalaaliMonthLength(jy,jm);
  for(let jd=1;jd<=last;jd++){
   const {gy,gm,gd}=jalaali.toGregorian(jy,jm,jd);
   const p=Object.fromEntries(fmt.formatToParts(new Date(Date.UTC(gy,gm-1,gd))).map(x=>[x.type,x.value]));
   assert.equal([p.year,p.month,p.day].join('/'),[jy,jm,jd].join('/'),'Gregorian '+iso(gy,gm,gd));days++;
   if(jd===1||jd===last){
    assert.equal(parseJalaliCivil([jy,jm,jd].join('/')),iso(gy,gm,gd));inverse++;
   }
  }
  assert.equal(parseJalaliCivil([jy,jm,last+1].join('/')),'invalid');invalid++;
 }
}
assert.equal(referenceAdapter.jalaliDate('2024-03-19T20:29:59Z'),'1402/12/29');
assert.equal(referenceAdapter.jalaliDate('2024-03-19T20:30:00Z'),'1403/1/1');
console.log(JSON.stringify({oracle:'jalaali-js@1.2.6',range:'1300–1499 SH',days,inverse,invalid,tehranBoundary:2,node:process.version,icu:process.versions.icu}));
