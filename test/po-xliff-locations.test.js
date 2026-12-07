import test from 'node:test';
import assert from 'node:assert/strict';
import {auditCatalog,parseCatalog,locateCatalogIssues,toSarif} from '../src/index.js';
const audit=(a,b,format)=>locateCatalogIssues(auditCatalog(parseCatalog(a,format,{role:'source'}),parseCatalog(b,format)),b,format);
test('PO context and multiline target positions',()=>{
 const a='msgctxt "menu"\nmsgid ""\n"Hello {n}"\nmsgstr ""\n';
 const b='msgctxt "menu"\nmsgid ""\n"Hello {n}"\nmsgstr ""\n"سلام"\n';
 const r=audit(a,b,'po');assert.equal(r.errors,1);assert.deepEqual(r.issues[0].location,{line:4,column:1});
});
test('one-slot PO maps both logical branches to the same physical slot',()=>{
 const po=(expr,slots,body)=>'msgid ""\nmsgstr "Plural-Forms: nplurals='+slots+'; plural='+expr+';\\n"\n\n'+body;
 const a=po('n!=1',2,'msgctxt "menu"\nmsgid "%d item"\nmsgid_plural "%d items"\nmsgstr[0] ""\nmsgstr[1] ""\n');
 const b=po('0',1,'msgctxt "menu"\nmsgid "%d item"\nmsgid_plural "%d items"\nmsgstr[0] "کالا"\n');
 const r=audit(a,b,'po');assert.equal(r.errors,2);assert.deepEqual(r.issues.map(i=>i.location),[{line:7,column:1},{line:7,column:1}]);
});
test('XLIFF target tag location and originalData technical changes',()=>{
 const x='<xliff version="2.0"><file id="app"><unit id="u"><segment id="s"><source>Hi {n}</source>\n  <target>سلام</target></segment></unit></file></xliff>';
 const r=audit(x,x,'xlf');assert.equal(r.errors,1);assert.deepEqual(r.issues[0].location,{line:2,column:3});
 assert.equal(toSarif(r).runs[0].results[0].locations[0].physicalLocation.region.startLine,2);
 const make=data=>'<xliff version="2.0"><file id="f"><unit id="u"><originalData><data id="d">'+data+'</data></originalData><segment id="s"><source>Hi<ph id="p" dataRef="d"/></source><target>سلام<ph id="p" dataRef="d"/></target></segment></unit></file></xliff>';
 assert.equal(audit(make('&lt;b&gt;'),make('&lt;b&gt;'),'xlf').errors,0);
 assert.ok(audit(make('&lt;b&gt;'),make('&lt;i&gt;'),'xlf').issues.some(i=>i.rule==='xliff.inline'));
 assert.throws(()=>parseCatalog(make('x').replace('dataRef="d"','dataRef="bad"'),'xlf'));
});

test('XLIFF rejects amplification from repeated originalData references',()=>{
 const data='x'.repeat(90000),tags='<ph id="a" dataRef="d"/>'.repeat(12);
 const x='<xliff version="2.0"><file id="f"><unit id="u"><originalData><data id="d">'+data+'</data></originalData><segment id="s"><source>Hi'+tags+'</source><target>سلام</target></segment></unit></file></xliff>';
 assert.throws(()=>parseCatalog(x,'xlf'),/normalized text limit/);
});
