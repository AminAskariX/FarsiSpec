#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { auditCatalog, auditJalali } from '../src/index.js';
const usage = 'Usage: farsispec check --source en.json --target fa.json [--config config.json] [--json] [--strict]\n       farsispec calendar [--json]';
try {
  const { positionals, values } = parseArgs({ allowPositionals: true, options: {
    source: { type: 'string' }, target: { type: 'string' }, config: { type: 'string' },
    json: { type: 'boolean' }, strict: { type: 'boolean' }, help: { type: 'boolean', short: 'h' }
  }});
  if (values.help || !positionals.length) console.log(usage);
  else {
    if (positionals.length !== 1) throw new Error(usage);
    const load = async path => JSON.parse(await readFile(path, 'utf8'));
    let result;
    if (positionals[0] === 'check') {
      if (!values.source || !values.target) throw new Error(usage);
      const opts = values.config ? await load(values.config) : {};
      if (!opts || typeof opts !== 'object' || (opts.ignorePaths !== undefined && (!Array.isArray(opts.ignorePaths) || opts.ignorePaths.some(x => typeof x !== 'string')))) throw new Error('Invalid config');
      result = auditCatalog(await load(values.source), await load(values.target), opts);
    } else if (positionals[0] === 'calendar') result = auditJalali();
    else throw new Error(usage);
    if (values.json) console.log(JSON.stringify(result, null, 2));
    else {
      for (const i of result.issues) console.log(JSON.stringify(i));
      console.log('FarsiSpec: ' + result.errors + ' errors, ' + result.warnings + ' warnings');
    }
    process.exitCode = result.errors || (values.strict && result.warnings) ? 1 : 0;
  }
} catch (error) {
  console.error('FarsiSpec: ' + JSON.stringify(error.message));
  process.exitCode = 2;
}
