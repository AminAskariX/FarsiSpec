import test from 'node:test';
import assert from 'node:assert/strict';
import {parseCatalog,auditCatalog} from '../src/index.js';
const source='msgid ""\nmsgstr "Plural-Forms: nplurals=2; plural=(n != 1);\\n"\n\nmsgid "%d item"\nmsgid_plural "%d items"\nmsgstr[0] ""\nmsgstr[1] ""\n';
const target='msgid ""\nmsgstr "Plural-Forms: nplurals=1; plural=0;\\n"\n\nmsgid "%d item"\nmsgid_plural "%d items"\nmsgstr[0] "%d کالا"\n';
test('explicit one-slot Gettext target is compared with both source variants',()=>{
 const a=parseCatalog(source,'po',{role:'source'}),b=parseCatalog(target,'po');
 assert.deepEqual(b['']['%d item'],['%d کالا','%d کالا']);
 assert.equal(auditCatalog(a,b).errors,0);
 assert.ok(auditCatalog(a,parseCatalog(target.replace('%d کالا','کالا'),'po')).errors>=2);
});
test('XLIFF 1.2 native code body is preserved as data and checked',()=>{
 const x='<xliff version="1.2"><file original="app"><trans-unit id="u"><source><bpt id="1">&lt;b&gt;</bpt>Hi<ept id="2">&lt;/b&gt;</ept><ph id="3">%s</ph></source><target><bpt id="1">&lt;b&gt;</bpt>سلام<ept id="2">&lt;/b&gt;</ept><ph id="3">%s</ph></target></trans-unit></file></xliff>';
 const a=parseCatalog(x,'xlf',{role:'source'}),b=parseCatalog(x,'xlf');
 assert.equal(auditCatalog(a,b).errors,0);
 const changed=x.replace('سلام<ept id="2">&lt;/b&gt;','سلام<ept id="2">&lt;/i&gt;');
 assert.ok(auditCatalog(a,parseCatalog(changed,'xlf')).issues.some(i=>i.rule==='xliff.inline'));
});
test('XLIFF 2 separated sc and ec are checked by exact technical markers',()=>{
 const x='<xliff version="2.0"><file id="app"><unit id="u"><segment><source><sc id="1"/>Hello<ec id="2" startRef="1"/></source><target><sc id="1"/>سلام<ec id="2" startRef="1"/></target></segment></unit></file></xliff>';
 const a=parseCatalog(x,'xlf',{role:'source'});assert.equal(auditCatalog(a,parseCatalog(x,'xlf')).errors,0);
 assert.ok(auditCatalog(a,parseCatalog(x.replace('سلام<ec id="2" startRef="1"','سلام<ec id="2" startRef="9"'),'xlf')).errors>0);
});
