#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { auditCatalog, auditJalali, inspectContracts, report, explainIssues, listRules, compareReports, toSarif, parseCatalog, detectFormat, pseudoCatalog, toHtml, runtimeCoverage, attachScope, runBrowserSuite, locateCatalogIssues, inspectGettextPlural } from '../src/index.js';
const usage = 'Usage: farsispec check --source en.json --target fa.json [--config config.json] [--json] [--strict]\n       farsispec calendar [--json]\n       farsispec contracts --adapter ./app.mjs [--operations normalizeDigits,jalaliDate] [--json]\n       farsispec rules [--json]\n       farsispec diff --baseline before.json --current after.json [--strict]\n       farsispec sarif --current report.json --artifact locales/fa.json\n       farsispec pseudo --source en.json [--config config.json]\n       farsispec html --current report.json [--language en|fa]\n       farsispec gettext --target fa.po [--plural-policy persian|singular-only|single] [--json]\n       farsispec mcp\n       farsispec studio [--port 4173] [--suite suite.json] [--visual-baseline dir] [--suite-output existing-dir]\n       farsispec browser --config suite.json --output new-dir [--visual-baseline dir] [--record] [--json]';
try {
  const { positionals, values } = parseArgs({ allowPositionals: true, options: {
    suite:{type:'string'}, 'suite-output':{type:'string'}, 'plural-policy':{type:'string'}, output: {type:'string'}, 'visual-baseline':{type:'string'}, record:{type:'boolean'}, port: { type: 'string' }, language: { type: 'string' }, baseline: { type: 'string' }, current: { type: 'string' }, artifact: { type: 'string' }, adapter: { type: 'string' }, operations: { type: 'string' }, source: { type: 'string' }, target: { type: 'string' }, config: { type: 'string' },
    json: { type: 'boolean' }, strict: { type: 'boolean' }, help: { type: 'boolean', short: 'h' }
  }});
  if (values.help || !positionals.length) console.log(usage);
  else {
    if (positionals.length !== 1) throw new Error(usage);
    const load = async path => JSON.parse(await readFile(path, 'utf8'));
    const catalog=async (path,role='target')=>parseCatalog(await readFile(path,'utf8'),detectFormat(path),{role});
    let result;
    if (positionals[0] === 'rules') { console.log(JSON.stringify(listRules(), null, 2)); }
    else if (positionals[0] === 'gettext') {
      if(!values.target||!['po','pot'].includes(detectFormat(values.target)))throw Error('gettext requires --target PO/POT');
      const p=inspectGettextPlural(await readFile(values.target,'utf8'),{policy:values['plural-policy']??'persian'});
      result={...report(p.issues),gettext:{checked:p.checked,policy:p.policy,applicable:p.applicable}};
    } else if (positionals[0] === 'mcp') {
      const {startMcp}=await import('../src/mcp.js');await startMcp();
    } else if (positionals[0] === 'browser') {
      if(!values.config||!values.output)throw Error('browser requires --config and --output');
      let playwright;try{playwright=await import('playwright');}catch{throw Error('Install Playwright locally: npm install --no-save playwright');}
      result=await runBrowserSuite(playwright,await load(values.config),{output:values.output,baseline:values['visual-baseline'],record:values.record});
    } else if (positionals[0] === 'studio') {
      const {startStudio}=await import('../src/studio-server.js');
      const studio=await startStudio({port:values.port===undefined?4173:Number(values.port),suite:values.suite?await load(values.suite):undefined,baseline:values['visual-baseline'],artifactRoot:values['suite-output']});
      console.log('FarsiSpec Studio: '+studio.url+' (Ctrl+C to stop)');
    } else if (positionals[0] === 'html') {
      if(!values.current)throw Error('html requires --current');
      console.log(toHtml(await load(values.current),{language:values.language??'en'}));
    } else if (positionals[0] === 'pseudo') {
      if(!values.source)throw Error('pseudo requires --source');
      const opts=values.config?await load(values.config):{};
      if(!opts||!['auto','simple','icu','lingui'].includes(opts.messageFormat??'auto'))throw Error('Invalid messageFormat');
      console.log(JSON.stringify(pseudoCatalog(await catalog(values.source,'source'),opts),null,2));
    } else if (positionals[0] === 'diff') {
      if (!values.baseline || !values.current) throw new Error('diff requires --baseline and --current');
      const delta = compareReports(await load(values.baseline),await load(values.current));
      console.log(JSON.stringify(delta,null,2));
      process.exitCode = !delta.passed || (values.strict && delta.introduced.length) ? 1 : 0;
    } else if (positionals[0] === 'sarif') {
      if (!values.current || !values.artifact) throw new Error('sarif requires --current and --artifact');
      console.log(JSON.stringify(toSarif(await load(values.current),{artifact:values.artifact}),null,2));
    } else if (positionals[0] === 'contracts') {
      if (!values.adapter) throw new Error('A trusted local --adapter module is required');
      const module = await import(pathToFileURL(resolve(values.adapter)).href);
      const resultRaw = await inspectContracts(module.default, values.operations ? values.operations.split(',') : []);
      result = {...report(resultRaw.issues), executed:resultRaw.executed, planned:resultRaw.planned,coverage:runtimeCoverage(resultRaw.planned,resultRaw.executed,resultRaw.issues)};
    } else if (positionals[0] === 'check') {
      if (!values.source || !values.target) throw new Error(usage);
      const opts = values.config ? await load(values.config) : {};
      if (!opts || typeof opts !== 'object' || (opts.ignorePaths !== undefined && (!Array.isArray(opts.ignorePaths) || opts.ignorePaths.some(x => typeof x !== 'string')))) throw new Error('Invalid config');
      if(!['auto','simple','icu','lingui'].includes(opts.messageFormat??'auto'))throw Error('Invalid messageFormat');
      result = attachScope(auditCatalog(await catalog(values.source,'source'), await catalog(values.target), opts),{source:values.source,target:values.target,config:opts});
      result=locateCatalogIssues(result,await readFile(values.target,'utf8'),detectFormat(values.target));
    } else if (positionals[0] === 'calendar') result = auditJalali();
    else throw new Error(usage);
    if (result) {
    result.issues = explainIssues(result.issues);
    if (values.json) console.log(JSON.stringify(result, null, 2));
    else {
      for (const i of result.issues) console.log(JSON.stringify(i));
      console.log('FarsiSpec: ' + result.errors + ' errors, ' + result.warnings + ' warnings');
    }
    process.exitCode = result.errors || (values.strict && result.warnings) ? 1 : 0;
    }
  }
} catch (error) {
  console.error('FarsiSpec: ' + JSON.stringify(error.message));
  process.exitCode = 2;
}
