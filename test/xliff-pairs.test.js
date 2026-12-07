import test from 'node:test';
import assert from 'node:assert/strict';
import {parseCatalog,auditCatalog} from '../src/index.js';
const doc=body=>'<xliff xmlns="urn:oasis:names:tc:xliff:document:2.0" version="2.1"><file id="f"><unit id="u">'+body+'</unit></file></xliff>';
test('unit-scoped sc/ec may span segments, separately on source and target',()=>{
 const x=doc('<segment id="a"><source><sc id="1"/>Hello</source><target><sc id="1"/>سلام</target></segment><segment id="b"><source>World<ec id="2" startRef="1"/></source><target>دنیا<ec id="2" startRef="1"/></target></segment>');
 assert.equal(auditCatalog(parseCatalog(x,'xlf',{role:'source'}),parseCatalog(x,'xlf')).errors,0);
 assert.throws(()=>parseCatalog(x.replace('دنیا<ec id="2" startRef="1"/>','دنیا<ec id="2" startRef="9"/>'),'xlf'),/unresolved/);
 assert.throws(()=>parseCatalog(x.replace('دنیا<ec id="2" startRef="1"/>','دنیا'),'xlf'),/unclosed/);
});
test('XLIFF rejects duplicate unit identities, wrong hierarchy and unsupported reference types',()=>{
 const s='<segment><source>Hi</source><target>سلام</target></segment>';
 assert.throws(()=>parseCatalog(doc(s).replace('</file>','<unit id="u">'+s+'</unit></file>'),'xlf'),/duplicate unit/);
 assert.throws(()=>parseCatalog(doc(s).replace('<unit id="u">','<unknown><unit id="u">').replace('</unit>','</unit></unknown>'),'xlf'),/hierarchy/);
 assert.throws(()=>parseCatalog(doc(s.replace('سلام','سلام<ph id="p" copyOf="q"/>')),'xlf'),/copyOf/);
 assert.throws(()=>parseCatalog('<xliff version="2.0"/>','xlf'),/no supported/);
});
test('XLIFF 1.2 validates explicit rid and implicit native pairing',()=>{
 const wrap=s=>'<xliff version="1.2"><file original="f"><body><trans-unit id="u"><source>'+s+'</source></trans-unit></body></file></xliff>';
 assert.doesNotThrow(()=>parseCatalog(wrap('<bpt id="1" rid="p">&lt;b&gt;</bpt>Hi<ept id="2" rid="p">&lt;/b&gt;</ept>'),'xlf'));
 assert.throws(()=>parseCatalog(wrap('<bpt id="1" rid="p">&lt;b&gt;</bpt>Hi<ept id="2" rid="q">&lt;/b&gt;</ept>'),'xlf'),/unresolved/);
 assert.throws(()=>parseCatalog(wrap('Hi<ept id="2">&lt;/b&gt;</ept>'),'xlf'),/unpaired/);
});
