import test from 'node:test';
import assert from 'node:assert/strict';
import { auditCatalog, inspectText, auditJalali } from '../src/index.js';
test('valid nested translations retain repeated tokens', () => {
  const r = auditCatalog({ a: ['Hi {name} {name}'] }, { a: ['سلام {name} {name}'] });
  assert.equal(r.errors, 0);
});
test('missing keys, type mismatch and token loss are errors', () => {
  const r = auditCatalog({ x: 'Hi {name} {name}', y: 1, z: true }, { x: 'سلام {name}', y: '۱' });
  assert.deepEqual(new Set(r.issues.map(i => i.rule)), new Set(['catalog.type','catalog.missing','template.placeholders']));
  assert.equal(r.errors, 3);
});
test('JSON pointer keys cannot collide', () => {
  const r = auditCatalog({ 'a/b': 'x', a: { b: 'Hi {n}' } }, { 'a/b': 'ایکس', a: { b: 'سلام' } });
  assert.equal(r.issues[0].path, '/a/b');
});
test('hidden bidi override and unpaired isolate are rejected', () => {
  const r = inspectText('سلام\u202e\u2066');
  assert.equal(r.filter(i => i.severity === 'error').length, 2);
});
test('valid half-space and balanced isolates are not flagged', () => {
  assert.deepEqual(inspectText('می‌روم \u2066ABC\u2069'), []);
});
test('Arabic variants and digits are detected', () => {
  const r = inspectText('كتاب 12', '', { digits: 'persian' });
  assert.equal(r.length, 2);
});
test('ignored brand text is not flagged', () => {
  assert.equal(auditCatalog({brand:'FarsiSpec'}, {brand:'FarsiSpec'}, {ignorePaths:['/brand']}).issues.length, 0);
});
test('ICU is explicitly flagged, not silently passed', () => {
  const r = auditCatalog({a:'{n, plural, one {One} other {Many}}'}, {a:'{n, plural, one {یک} other {چند}}'});
  assert.equal(r.issues[0].rule, 'template.icu-review');
});
test('Tehran and Jalali boundary fixtures', () => assert.equal(auditJalali().errors, 0));
test('wrong calendar fails known fixtures', () => {
  assert.equal(auditJalali(new Intl.DateTimeFormat('en-US', {year:'numeric', month:'numeric', day:'numeric',timeZone:'UTC'})).errors, 5);
});
