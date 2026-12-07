// FarsiSpec: deterministic localization checks.
import {validateCatalogData} from './catalog-data.js';
import {auditXliffCodes} from './xliff-codes.js';
import {applySuppressions} from './policy.js';
import { auditIcu, isIcu, hasNumericTags } from './icu.js';
import { auditMarkup } from './markup.js';
import { catalogCoverage } from './coverage.js';
import { validateGlossary, inspectGlossary, inspectConsistency } from './glossary.js';
const own = (obj, key) => Object.hasOwn(obj, key);
const issue = (rule, severity, path, message, detail = {}) =>
  ({ rule, severity, path, message, ...detail });
const persian = /[\u0600-\u06ff]/u;
const latinWord = /[A-Za-z]{2,}/g;
const forbiddenBidi = /[\u202a-\u202e]/u;
const invisible = /[\u200b\u200d\u2060\ufeff]/u;
const escapePointer = key => key.replace(/~/g, '~0').replace(/\//g, '~1');

function flatten(value, path = '', map = new Map()) {
  if (value !== null && typeof value === 'object') {
    const keys = Object.keys(value);
    if (!keys.length) map.set(path, Array.isArray(value) ? [] : {});
    for (const key of keys) flatten(value[key], path + '/' + escapePointer(key), map);
  } else map.set(path, value);
  return map;
}

// Supports simple {name}, {{name}}, :name and printf tokens. ICU complex
// messages are intentionally flagged for review rather than misparsed.
function tokens(s) {
  return [...s.matchAll(/%%|\{\{\s*([\w.-]+)\s*\}\}|\{\s*([\w.-]+)\s*\}|(?<![\w:]):([A-Za-z_]\w*)|%(?:\d+\$)?[sdif]/g)]
    .filter(m=>m[0]!=='%%').map(m => m[1] ? '{{'+m[1]+'}}' : m[2] ? '{'+m[2]+'}' : m[3] ? ':'+m[3] : m[0]).sort();
}
function type(v) {
  return v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v;
}
function compareShape(source, target, path, out) {
  if (type(source) !== type(target)) {
    out.push(issue('catalog.type', 'error', path, 'Translation value type differs from source.'));
    return;
  }
  if (source && typeof source === 'object') {
    for (const k of Object.keys(source)) {
      const p = path + '/' + escapePointer(k);
      if (!own(target, k)) out.push(issue('catalog.missing', 'error', p, 'Missing translation key.'));
      else compareShape(source[k], target[k], p, out);
    }
    for (const k of Object.keys(target)) if (!own(source,k))
      out.push(issue('catalog.extra', 'warning', path + '/' + escapePointer(k), 'Unexpected translation key.'));
  }
}

export function inspectText(value, path = '', options = {}) {
  const out = [];
  if (typeof value !== 'string') return out;
  if (/[يك]/u.test(value)) out.push(issue('unicode.arabic-letters', 'warning', path, 'Arabic yeh/kaf in Persian text.'));
  if (value !== value.normalize('NFC')) out.push(issue('unicode.nfc', 'warning', path, 'Non-NFC Unicode sequence.'));
  if (forbiddenBidi.test(value)) out.push(issue('unicode.bidi-override', 'error', path, 'Explicit bidi embedding/override control.'));
  if (invisible.test(value)) out.push(issue('unicode.invisible', 'warning', path, 'Potential unintended invisible character.'));
  if (/\u200c{2,}|(?:^|\s)\u200c|\u200c(?:\s|$)/u.test(value))
    out.push(issue('unicode.zwnj', 'warning', path, 'Suspicious zero-width non-joiner placement.'));
  let depth = 0, unbalanced = false;
  for (const c of value) {
    if (/[\u2066-\u2068]/u.test(c)) depth++;
    if (c === '\u2069') { if (depth === 0) unbalanced = true; else depth--; }
  }
  if (depth || unbalanced) out.push(issue('unicode.bidi-isolate', 'error', path, 'Unbalanced bidi isolate controls.'));
  if (options.digits === 'persian' && persian.test(value) && /[0-9\u0660-\u0669]/u.test(value))
    out.push(issue('typography.digits', 'warning', path, 'Non-Persian digits in Persian string.'));
  return out;
}

export function auditCatalog(source, target, options = {}) {
  validateCatalogData(source);validateCatalogData(target);
  const out = [];
  if(!options||typeof options!=='object'||Array.isArray(options))throw Error('Invalid config');
  if(options.ignorePaths!==undefined&&(!Array.isArray(options.ignorePaths)||options.ignorePaths.some(p=>typeof p!=='string')))throw Error('Invalid ignorePaths');
  if(!['auto','simple','icu','lingui'].includes(options.messageFormat??'auto')||!['any','persian'].includes(options.digits??'any'))throw Error('Invalid catalog policy');
  if(options.htmlPaths!==undefined&&(!Array.isArray(options.htmlPaths)||options.htmlPaths.some(p=>typeof p!=='string')))throw Error('Invalid htmlPaths');
  const htmlPaths=new Set(options.htmlPaths??[]);
  const glossary=validateGlossary(options.glossary??[]), pairs=[];
  if(options.consistency!==undefined&&typeof options.consistency!=='boolean')throw Error('consistency must be boolean');
  compareShape(source, target, '', out);
  const a = flatten(source), b = flatten(target);
  const ignored = new Set(options.ignorePaths || []);
  for (const [path, original] of a) {
    if (ignored.has(path) || !b.has(path) || typeof original !== 'string') continue;
    const translated = b.get(path);
    if (typeof translated !== 'string') continue;
    pairs.push({path,source:original,target:translated});
    out.push(...auditXliffCodes(original,translated,path));
    if(htmlPaths.has(path))out.push(...auditMarkup(original,translated,path));
    out.push(...inspectGlossary(original,translated,path,glossary));
    if (original.trim() && !translated.trim()) out.push(issue('catalog.empty', 'error', path, 'Empty translation.'));
    if (options.messageFormat === 'icu' || (options.messageFormat !== 'simple' && (isIcu(original) || isIcu(translated) || (options.messageFormat==='lingui'&&(hasNumericTags(original)||hasNumericTags(translated)))))) {
      const numericTags=options.messageFormat==='lingui'||(options.messageFormat!=='icu'&&(hasNumericTags(original)||hasNumericTags(translated)));
      out.push(...auditIcu(original, translated, path,{numericTags}));
    } else if (JSON.stringify(tokens(original)) !== JSON.stringify(tokens(translated))) {
      out.push(issue('template.placeholders', 'error', path, 'Placeholder set or multiplicity differs.', { expected: tokens(original), actual: tokens(translated) }));
    }
    const printf = s => [...s.matchAll(/%%|%[sdif]/g)].map(m=>m[0]).filter(t=>t!=='%%');
    if (JSON.stringify(printf(original)) !== JSON.stringify(printf(translated)) && JSON.stringify(tokens(original)) === JSON.stringify(tokens(translated))) {
      out.push(issue('template.printf-order','error',path,'Non-indexed printf token order differs.',{expected:printf(original),actual:printf(translated)}));
    }
    if (original === translated && latinWord.test(original)) {
      out.push(issue('catalog.unchanged', 'warning', path, 'Unchanged Latin source; review brand names and untranslated strings.'));
    }
    latinWord.lastIndex = 0;
  }
  if(options.consistency)out.push(...inspectConsistency(pairs));
  for (const [path, value] of b) if (!ignored.has(path)) out.push(...inspectText(value, path, options));
  const result=applySuppressions(out,options.suppressions??[],options.asOf);
  return {...report(result.issues),coverage:catalogCoverage(a,b,ignored,out),suppressed:result.suppressed,asOf:result.asOf};
}

export function report(issues) {
  const errors = issues.filter(i => i.severity === 'error').length;
  return { schemaVersion: 1, passed: errors === 0, errors, warnings: issues.length - errors, issues };
}

export function auditJalali(formatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn', {
  timeZone: 'Asia/Tehran', year: 'numeric', month: 'numeric', day: 'numeric'
})) {
  const fixtures = [
    ['2024-03-19T12:00:00Z', '1402/12/29'],
    ['2024-03-20T12:00:00Z', '1403/1/1'],
    ['2025-03-20T12:00:00Z', '1403/12/30'],
    ['2025-03-21T12:00:00Z', '1404/1/1'],
    ['2024-03-19T21:00:00Z', '1403/1/1']
  ];
  const out = [];
  for (const [input, expected] of fixtures) {
    const parts = Object.fromEntries(formatter.formatToParts(new Date(input)).map(p => [p.type, p.value]));
    const actual = [parts.year, parts.month, parts.day].join('/');
    if (actual !== expected) out.push(issue('calendar.boundary', 'error', input, 'Jalali date or Tehran midnight mismatch.', { expected, actual }));
  }
  return report(out);
}

export { inspectContracts, contractCases, referenceAdapter } from './contracts.js';
export { inspectPage } from './browser.js';
export { explainRule, explainIssues, listRules } from './guidance.js';

export { auditIcu } from './icu.js';
export { compareReports, toSarif } from './regression.js';

export { pseudoText,pseudoCatalog } from './pseudo.js';
export { parseCatalog,detectFormat } from './formats.js';
export { validateGlossary } from './glossary.js';

export { toHtml } from './html.js';
export { runtimeCoverage } from './coverage.js';

export {inspectScenario} from './scenarios.js';

export {auditMarkup} from './markup.js';
export {inspectAccessibility,inspectMixedDirection} from './accessibility.js';

export {normalizeSearch,roundToman,parseJalaliCivil,extendedContractCases} from './locale-extended.js';

export {applySuppressions,attachScope,policyHash} from './policy.js';

export {comparePng} from './visual.js';
export {validateSuite,runBrowserSuite} from './browser-suite.js';

export {githubAnnotations} from './annotations.js';

export {importReport} from './import-report.js';

export {locateJsonIssues,locateCatalogIssues} from './locations.js';

export {inspectGettextPlural} from './gettext-policy.js';
export {sortPersian,collationCases} from './collation.js';

export {openProject} from './project-bundle.js';
