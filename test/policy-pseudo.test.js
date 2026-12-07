import test from 'node:test';
import assert from 'node:assert/strict';
import { auditCatalog,pseudoCatalog,pseudoText,parseCatalog,detectFormat } from '../src/index.js';
const glossary=[{id:'cart',source:'cart',preferred:['سبد خرید'],forbidden:['کارت']}];
test('glossary matches whole terms and ignores unrelated source',()=>{
 const r=auditCatalog({a:'Open cart',b:'Cartoon',c:'Cart'},{a:'کارت',b:'تصویر',c:'سبد خرید'},{glossary});
 assert.deepEqual(r.issues.filter(i=>i.rule.startsWith('glossary.')).map(i=>i.rule),['glossary.preferred','glossary.forbidden']);
});
test('glossary supports variants and path scope',()=>{
 const g=[{id:'x',source:'order',preferred:['سفارش','سفارش‌ها'],paths:['/checkout'],severity:'error'}];
 const r=auditCatalog({checkout:{a:'Order'},a:'Order'},{checkout:{a:'خرید'},a:'خرید'},{glossary:g});
 assert.equal(r.errors,1);assert.equal(r.issues[0].path,'/checkout/a');
});
test('consistency is optional and warns on contextual variation',()=>{
 const a={a:'Home',b:'Home'},b={a:'خانه',b:'صفحه اصلی'};
 assert.equal(auditCatalog(a,b).warnings,0);
 assert.equal(auditCatalog(a,b,{consistency:true}).warnings,2);
});
test('invalid glossary cannot silently pass',()=>assert.throws(()=>auditCatalog({}, {}, {glossary:[{id:'x',source:'',preferred:[]}]})));
test('pseudo simple preserves variables tags URL and values',()=>{
 const a={a:'Hello {name} {{user}} :id %s <b>world</b> https://example.com',b:4};
 const b=pseudoCatalog(a);
 assert.equal(b.b,4);assert.match(b.a,/\{name\} \{\{user\}\} :id %s <b>.*<\/b> https:\/\/example.com/);
 assert.equal(auditCatalog(a,b).errors,0);assert.notEqual(a.a,b.a);
});
test('pseudo ICU preserves branches and nested formatting',()=>{
 const s='{n, plural, offset:1 =0 {None} one {<b>{name}</b> # item} other {# items}}';
 assert.equal(auditCatalog({a:s},{a:pseudoText(s)}).errors,0);
});
test('pseudo malformed ICU fails',()=>assert.throws(()=>pseudoText('{n, plural, one {item}}')));
test('YAML nested strings and cross-format comparison',()=>{
 const a=parseCatalog('checkout:\n  total: "Total: {amount}"\n','yaml');
 const b=parseCatalog('{"checkout":{"total":"مبلغ: {amount}"}}');
 assert.equal(auditCatalog(a,b).errors,0);
 assert.equal(detectFormat('fa.YML'),'yml');
});
test('unsafe YAML, duplicates, alias and unsupported formats fail',()=>{
 for(const s of ['a: 1\na: 2','a: &x [1]\nb: *x','a: !unknown x','__proto__: x'])assert.throws(()=>parseCatalog(s,'yaml'));
 assert.throws(()=>parseCatalog('x','php'));assert.throws(()=>parseCatalog('null'));
});
