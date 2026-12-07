import test from 'node:test';
import assert from 'node:assert/strict';
import {locateJsonIssues,report,toSarif,githubAnnotations} from '../src/index.js';
test('exact JSON key and array positions with escaped pointer and CRLF',()=>{
 const text='{\r\n  "a/b": [\r\n    "x"\r\n  ],\r\n  "a~b": "y"\r\n}';
 const issues=['/a~1b','/a~1b/0','/a~0b','/missing'].map(path=>({rule:path==='/missing'?'catalog.missing':'template.placeholders',path,severity:'error',message:'test'}));
 const r=locateJsonIssues(report(issues),text);
 assert.deepEqual(r.issues.map(i=>i.location),[{line:2,column:3},{line:3,column:5},{line:5,column:3},undefined]);
 const sarif=toSarif(r).runs[0].results;assert.equal(sarif[0].locations[0].physicalLocation.region.startLine,2);
 assert.equal(sarif[3].locations[0].physicalLocation.region,undefined);
 assert.ok(githubAnnotations(r,'fa.json')[0].includes('line=2,col=3'));
});
