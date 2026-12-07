import test from 'node:test';
import assert from 'node:assert/strict';
import {parseCatalog,normalizeSearch,roundToman,parseJalaliCivil,inspectContracts,referenceAdapter} from '../src/index.js';
test('JSON rejects decoded duplicate keys but allows distinct nested keys',()=>{
 assert.throws(()=>parseCatalog('{"a":1,"\\u0061":2}'),/Duplicate JSON key/);
 assert.throws(()=>parseCatalog('{"x":[{"a":1,"a":2}]}'),/Duplicate JSON key/);
 assert.deepEqual(parseCatalog('{"a":{"a":1},"b":[{"a":2}]}'),{a:{a:1},b:[{a:2}]});
});
test('JSON scanner handles escapes and bounded nesting',()=>{
 assert.equal(parseCatalog('{"x":"a\\\\b\\\"c"}').x,'a\\b"c');
 assert.throws(()=>parseCatalog('['.repeat(102)+'0'+']'.repeat(102)),/nesting/);
});
test('exact rounding policies and negative boundaries',()=>{
 assert.equal(roundToman('-11','floor'),'-2');
 assert.equal(roundToman('-11','ceil'),'-1');
 assert.equal(roundToman('-19','truncate'),'-1');
 assert.equal(roundToman('90071992547409935'),'9007199254740994');
 assert.throws(()=>roundToman('1.5'));
});
test('Persian search normalization is explicit and idempotent',()=>{
 const s=normalizeSearch('  كِتاب يک‌ ۱۲ ');
 assert.equal(s,'کتاب یک 12');assert.equal(normalizeSearch(s),s);
});
test('civil date leap boundaries and invalid dates',()=>{
 assert.equal(parseJalaliCivil('1403/12/30'),'2025-03-20');
 assert.equal(parseJalaliCivil('1402/12/30'),'invalid');
 assert.equal(parseJalaliCivil('1404/1/1'),'2025-03-21');
});
test('extended contracts are opt-in and reference fixtures pass',async()=>{
 const r=await inspectContracts(referenceAdapter,['normalizeSearch','roundToman','parseJalaliCivil']);
 assert.equal(r.planned,11);assert.deepEqual(r.issues,[]);
 assert.equal((await inspectContracts(referenceAdapter)).planned,16);
});
