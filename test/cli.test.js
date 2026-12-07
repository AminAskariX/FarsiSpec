import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
const run = (...args) => spawnSync(process.execPath, ['bin/farsispec.js', ...args], {encoding:'utf8'});
test('JSON reports and exit status', () => {
  const r = run('check','--source','fixtures/en.json','--target','fixtures/fa.json','--json');
  assert.equal(r.status,1);
  assert.ok(JSON.parse(r.stdout).errors > 0);
});
test('invalid input uses exit status 2', () => assert.equal(run('check').status,2));
test('calendar check succeeds', () => assert.equal(run('calendar','--json').status,0));
