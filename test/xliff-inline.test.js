import test from 'node:test';
import assert from 'node:assert/strict';
import {parseCatalog,auditCatalog,pseudoCatalog} from '../src/index.js';
const doc=(source,target,state='translated')=>'<xliff version="2.0"><file id="app"><unit id="u"><segment id="s" state="'+state+'"><source>'+source+'</source><target>'+target+'</target></segment></unit></file></xliff>';
const audit=x=>auditCatalog(parseCatalog(x,'xlf',{role:'source'}),parseCatalog(x,'xlf'));
test('XLIFF inline code IDs, nested pairs and attributes survive prose translation',()=>{
 const x=doc('Read <pc id="b">this <ph id="v"/></pc>','<pc id="b">بخوانید <ph id="v"/></pc>');
 assert.equal(audit(x).errors,0);
 assert.equal(audit(doc('Read <pc id="b">this <ph id="v"/></pc>','<pc id="b">بخوانید <ph id="wrong"/></pc>')).issues.some(i=>i.rule==='xliff.inline'),true);
 assert.equal(audit(doc('Read <ph id="a"/><ph id="b"/>','بخوانید <ph id="b"/><ph id="a"/>')).errors,1);
});
test('XLIFF pending state is untranslated, unknown inline codes fail closed',()=>{
 assert.ok(audit(doc('Hello','سلام','initial')).issues.some(i=>i.rule==='catalog.empty'));
 assert.throws(()=>parseCatalog(doc('Read <ph id="a">native</ph>','سلام'),'xlf'));
 assert.throws(()=>parseCatalog(doc('Read <pc>text</pc>','سلام'),'xlf'));
});
test('XLIFF 1.2 paired g and empty x codes',()=>{
 const x='<xliff version="1.2"><file original="app"><body><trans-unit id="u"><source><g id="a">Hi<x id="b"/></g></source><target><g id="a">سلام<x id="b"/></g></target></trans-unit></body></file></xliff>';
 assert.equal(audit(x).errors,0);
 const a=parseCatalog(x,'xlf',{role:'source'});
 assert.equal(auditCatalog(a,pseudoCatalog(a)).errors,0);
});
