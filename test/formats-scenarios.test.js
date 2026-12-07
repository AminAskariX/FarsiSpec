import test from 'node:test';
import assert from 'node:assert/strict';
import {parseCatalog,auditCatalog,inspectScenario} from '../src/index.js';
test('PO context and fuzzy translations',()=>{
 const po='msgctxt "menu"\nmsgid "Open {name}"\nmsgstr "باز کردن {name}"\n\n#, fuzzy\nmsgid "Close"\nmsgstr "بستن"\n';
 const a=parseCatalog(po,'po',{role:'source'}),b=parseCatalog(po,'po',{role:'target'});
 assert.equal(a.menu['Open {name}'],'Open {name}');
 assert.equal(b.menu['Open {name}'],'باز کردن {name}');
 assert.equal(auditCatalog(a,b).errors,1);
});
test('PO plural branches stay distinct',()=>{
 const po='msgid ""\nmsgstr "Plural-Forms: nplurals=2; plural=(n != 1);\\n"\n\nmsgid "%d item"\nmsgid_plural "%d items"\nmsgstr[0] "%d کالا"\nmsgstr[1] "کالا"\n';
 assert.equal(auditCatalog(parseCatalog(po,'po',{role:'source'}),parseCatalog(po,'po')).errors,1);
});
test('XLIFF 1.2 and 2.0 extract plain segments',()=>{
 for(const xml of ['<xliff version="1.2"><file original="app"><body><trans-unit id="1"><source>Hi {n}</source><target>سلام {n}</target></trans-unit></body></file></xliff>','<xliff version="2.0"><file id="app"><unit id="1"><segment id="s"><source>Hi {n}</source><target>سلام {n}</target></segment></unit></file></xliff>']){
  assert.equal(auditCatalog(parseCatalog(xml,'xlf',{role:'source'}),parseCatalog(xml,'xlf')).errors,0);
 }
});
test('XLIFF refuses DTD and unsupported inline codes',()=>{
 assert.throws(()=>parseCatalog('<!DOCTYPE xliff [<!ENTITY x SYSTEM "file:///etc/passwd">]><xliff version="1.2"/>','xlf'));
 assert.throws(()=>parseCatalog('<xliff version="1.2"><file original="app"><trans-unit id="1"><source>Hi <unsupported id="x"/></source></trans-unit></file></xliff>','xlf'));
});
test('PHP literal arrays and escapes',()=>{
 const x=parseCatalog("<?php /* comment */ return ['a' => ['b' => 'سلام'], 'c' => \"line\\ntext\", 'd' => array('x' => 'it\\'s'),];",'php');
 assert.equal(x.a.b,'سلام');assert.equal(x.c,'line\ntext');assert.equal(x.d.x,"it's");
});
test('PHP rejects execution, expressions, interpolation and duplicates',()=>{
 for(const s of ["<?php return ['x'=>system('id')];","<?php return ['x'=>'a'.'b'];",'<?php return ["x"=>"$foo"];',"<?php return ['x'=>'a','x'=>'b'];","<?php return ['x'=>'a']; echo 1;"])assert.throws(()=>parseCatalog(s,'php'));
});
test('scenario failure stops unexecuted steps, validation is explicit',async()=>{
 const p={locator:()=>({fill:async()=>{throw Error('not found')}})};
 const r=await inspectScenario(p,{id:'form',steps:[{action:'fill',selector:'#a',value:'۱۲'},{action:'expectValue',selector:'#a',value:'12'}]});
 assert.equal(r.issues[0].rule,'scenario.execution');assert.equal(r.executed.length,0);assert.equal(r.planned,2);
 await assert.rejects(inspectScenario(p,{id:'bad',steps:[{action:'eval',selector:'x'}]}));
});
