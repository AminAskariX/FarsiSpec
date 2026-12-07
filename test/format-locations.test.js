import test from 'node:test';
import assert from 'node:assert/strict';
import {locateCatalogIssues,report} from '../src/index.js';
const r=report(['/a/b','/a/b/0','/missing'].map(path=>({path,rule:path==='/missing'?'catalog.missing':'template.placeholders',severity:'error',message:'test'})));
test('YAML exact scalar key and sequence item positions',()=>{
 const x=locateCatalogIssues(r,'a:\n  b:\n    - سلام\n','yaml');
 assert.deepEqual(x.issues.map(i=>i.location),[{line:2,column:3},{line:3,column:7},undefined]);
});
test('PHP literal key positions including comments and nested arrays',()=>{
 const x=locateCatalogIssues(r,"<?php\nreturn [\n 'a' => [\n  // test\n  'b' => 'سلام',\n ],\n];",'php');
 assert.deepEqual(x.issues.map(i=>i.location),[{line:5,column:3},undefined,undefined]);
 assert.throws(()=>locateCatalogIssues(r,"<?php return ['a'=>system('x')];",'php'));
});
test('unsupported formats retain file-level diagnostics',()=>assert.equal(locateCatalogIssues(r,'unmapped','txt'),r));
test('valid PO with unmapped paths remains file-level; invalid PO is rejected',()=>{
 const result=locateCatalogIssues(r,'msgid "a"\nmsgstr "سلام"\n','po');assert.deepEqual(result.issues,r.issues);
 assert.throws(()=>locateCatalogIssues(r,'msgid "a"','po'));
});
