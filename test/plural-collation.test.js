import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectGettextPlural,sortPersian,inspectContracts,referenceAdapter} from '../src/index.js';
const po=expr=>'msgid ""\nmsgstr "Plural-Forms: nplurals=2; plural='+expr+';\\n"\n\nmsgid "%d item"\nmsgid_plural "%d items"\nmsgstr[0] "%d کالا"\nmsgstr[1] "%d کالا"\n';
test('Persian integer plural policy includes zero and one in first slot',()=>{
 assert.equal(inspectGettextPlural(po('(n > 1)')).issues.length,0);
 assert.equal(inspectGettextPlural(po('n != 1')).issues[0].rule,'gettext.plural-policy');
 assert.equal(inspectGettextPlural(po('n != 1'),{policy:'singular-only'}).issues.length,0);
 assert.equal(inspectGettextPlural(po('n > 1 || n == 0')).issues.length,1);
});
test('no plural entries are explicitly not applicable',()=>{
 assert.equal(inspectGettextPlural('msgid "Hi"\nmsgstr "سلام"\n').applicable,false);
});
test('Persian collation preserves original display values and is stable',async()=>{
 const input=['کالا ۱۲','کالا ۲','کالا ۱'];
 assert.deepEqual(sortPersian(input),['کالا ۱','کالا ۲','کالا ۱۲']);
 assert.deepEqual(input,['کالا ۱۲','کالا ۲','کالا ۱']);
 const r=await inspectContracts(referenceAdapter,['sortPersian']);
 assert.equal(r.planned,3);assert.deepEqual(r.issues,[]);
});
