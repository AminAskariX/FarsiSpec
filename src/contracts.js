import {extendedContractCases,normalizeSearch,roundToman,parseJalaliCivil} from './locale-extended.js';
import {sortPersian,collationCases} from './collation.js';
// Runtime contracts: verify the application's behavior, not its screenshots.
const issue = (rule, path, message, expected, actual) => ({ rule, severity: 'error', path, message, expected, actual });
const ascii = s => String(s).replace(/[۰-۹٠-٩]/g, c => String(c.charCodeAt(0) - (c >= '۰' ? 0x6f0 : 0x660)));
export const contractCases = Object.freeze([
  { id: 'digits.persian', operation: 'normalizeDigits', input: '۱۲۳۴۵۶۷۸۹۰', expected: '1234567890' },
  { id: 'digits.arabic', operation: 'normalizeDigits', input: '١٢٣٤٥٦٧٨٩٠', expected: '1234567890' },
  { id: 'digits.mixed', operation: 'normalizeDigits', input: 'ID-۱۲٣4', expected: 'ID-1234' },
  { id: 'digits.leading-zero', operation: 'normalizeDigits', input: '۰۹۱۲', expected: '0912' },
  { id: 'calendar.nowruz-1403', operation: 'jalaliDate', input: '2024-03-20T00:00:00Z', expected: '1403/1/1' },
  { id: 'calendar.leap-1403', operation: 'jalaliDate', input: '2025-03-20T12:00:00Z', expected: '1403/12/30' },
  { id: 'calendar.nowruz-1404', operation: 'jalaliDate', input: '2025-03-21T00:00:00Z', expected: '1404/1/1' },
  { id: 'calendar.tehran-before-midnight', operation: 'jalaliDate', input: '2024-03-19T20:29:59Z', expected: '1402/12/29' },
  { id: 'calendar.tehran-midnight', operation: 'jalaliDate', input: '2024-03-19T20:30:00Z', expected: '1403/1/1' },
  { id: 'money.rial-to-toman', operation: 'rialToToman', input: '123450', expected: '12345' },
  { id: 'money.fractional-toman', operation: 'rialToToman', input: '15', expected: '1.5' },
  { id: 'money.large-exact', operation: 'rialToToman', input: '90071992547409930', expected: '9007199254740993' },
  { id: 'plural.zero', operation: 'pluralCategory', input: 0, expected: 'one' },
  { id: 'plural.one', operation: 'pluralCategory', input: 1, expected: 'one' },
  { id: 'plural.two', operation: 'pluralCategory', input: 2, expected: 'other' },
  { id: 'plural.decimal', operation: 'pluralCategory', input: 0.5, expected: 'one' }
].map(Object.freeze));
export async function inspectContracts(adapter, operations = []) {
  const all=[...contractCases,...extendedContractCases,...collationCases];
  const cases = operations.length?all.filter(c=>operations.includes(c.operation)):contractCases;
  if (!cases.length || operations.some(op => !all.some(c => c.operation === op))) throw new Error('Unknown contract operation');
  const issues = [], executed = [];
  for (const c of cases) {
    if (typeof adapter?.[c.operation] !== 'function') {
      issues.push(issue('runtime.missing-adapter', c.id, 'Required adapter function is missing.', c.operation, null));
      continue;
    }
    try {
      const actual = await adapter[c.operation](c.input);
      executed.push(c.id);
      const comparable=c.operation==='sortPersian'&&Array.isArray(actual)?JSON.stringify(actual):actual;
      if (comparable !== c.expected) issues.push(issue('runtime.mismatch', c.id, 'Application output violates the selected locale contract.', c.expected, actual === undefined ? null : String(actual)));
    } catch (e) { issues.push(issue('runtime.exception', c.id, 'Application adapter threw an exception.', c.expected, String(e.message ?? e))); }
  }
  return { issues, executed, planned: cases.length };
}
// Reference adapter for demonstrations only; applications must supply their own.
export const referenceAdapter = {
  normalizeDigits: ascii,
  normalizeSearch,roundToman,parseJalaliCivil,sortPersian,
  jalaliDate: input => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn', { timeZone:'Asia/Tehran', year:'numeric', month:'numeric', day:'numeric' }).formatToParts(new Date(input)).map(v => [v.type,v.value]));
    return [p.year,p.month,p.day].join('/');
  },
  rialToToman: input => {
    const n = BigInt(input), abs = n < 0n ? -n : n;
    return (n < 0n ? '-' : '') + String(abs / 10n) + (abs % 10n ? '.' + String(abs % 10n) : '');
  },
  pluralCategory: input => new Intl.PluralRules('fa-IR').select(input)
};
