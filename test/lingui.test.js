import test from 'node:test';
import assert from 'node:assert/strict';
import {auditCatalog,auditIcu,pseudoText} from '../src/index.js';
const audit=(a,b,options={})=>auditCatalog({x:a},{x:b},options);
test('Lingui numeric rich text with nested ICU is recognized without losing argument contracts',()=>{
 const a='Expires within <0>{value, plural, one {# day} other {# days}}</0>';
 const b='تا <0>{value, plural, one {# روز} other {# روز}}</0> دیگر منقضی می‌شود';
 assert.equal(audit(a,b).errors,0);
 assert.ok(audit(a,b.replaceAll('<0>','<1>').replaceAll('</0>','</1>')).errors);
 assert.ok(audit(a,b.replace('# روز','روز')).errors);
 assert.ok(auditIcu(a,b).length);
});
test('explicit Lingui mode checks numeric tags without typed ICU and distinguishes standalone tags',()=>{
 const o={messageFormat:'lingui'};
 assert.equal(audit('Open <0>{name}</0><1/>','بازکردن <0>{name}</0><1/>',o).errors,0);
 assert.ok(audit('Open <0>{name}</0>','بازکردن {name}',o).errors);
 assert.ok(audit('Hi <0/>','سلام <0></0>',o).errors);
 assert.ok(audit('Hi <0>name</0>','سلام <0>نام</1>',o).errors);
 assert.ok(audit('Hi <0>{name}</0>','سلام <0>{name}</0><fsNumericComponentPair0>extra</fsNumericComponentPair0>',o).errors);
 assert.throws(()=>pseudoText('<0>{n, plural, other {# items}}</0>',o));
});
