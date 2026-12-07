<p align="center"><img src="assets/hero.svg" alt="FarsiSpec" width="100%"></p>

# English guide — Persian QA for non-Persian speakers

[Home](../README.md) · [فارسی](README.fa.md)

You do not need to understand Persian grammar to find a missing variable, the wrong Unicode character, a broken calendar, or a right-to-left layout regression. FarsiSpec turns these into testable engineering contracts. It cannot certify that translated prose means the same thing as its source; obtain a native reviewer for that part.

## 1. Install and run

Requires Node.js 20+ and Git. Clone the project, run `npm test`, and optionally run `npm link` to make the `farsispec` executable available. Run npm install before testing. No npm registry release yet.

```bash
git clone https://github.com/AminAskariX/FarsiSpec.git
cd FarsiSpec
npm install
npm test
node bin/farsispec.js --help
```

For a graphical alternative, run npm run studio and follow the [Studio guide](STUDIO.en.md).

## 2. Compare your catalogs

Export source and Persian translations as JSON using the same structure (nested objects and arrays are supported). See [catalog formats](FORMATS.en.md) for YAML, Gettext, XLIFF and restricted PHP support.

```bash
node bin/farsispec.js check --source locales/en.json --target locales/fa.json --json
```

Suppose the source has `"total": "Total: {amount}"` and the target has `"total": "مبلغ کل"`. FarsiSpec returns a `template.placeholders` error at `/total`. You do not need to read the target text: restore the exact token `{amount}` in consultation with the translator. An example correction is `"مبلغ کل: {amount}"`.

Each report contains a stable rule ID, severity, JSON Pointer, English message and bilingual guidance. Some rules also provide expected and actual values. A JSON Pointer uses `~1` for slash and `~0` for tilde in keys.

| Rule | What you do |
| --- | --- |
| catalog.missing | Add the reported key; ask for its translation |
| template.placeholders | Preserve variable names, syntax and multiplicity |
| unicode.arabic-letters | Replace Arabic yeh/kaf with Persian equivalents unless intentional |
| unicode.bidi-isolate | Balance direction isolates |
| catalog.unchanged | Ask whether the English word is an intentional brand or untranslated text |
| icu.syntax / icu.arguments / icu.selectors | Repair malformed ICU, preserve variables and required branches |

Run `node bin/farsispec.js rules` for the machine-readable bilingual rule catalog. Not every warning is a defect. Do not blanket-replace Unicode characters or translate identifiers.

## 3. Configure policy and CI

Create a JSON configuration:

```json
{
  "digits": "persian",
  "ignorePaths": ["/brand", "/technical/apiVersion"]
}
```

`digits` defaults to unrestricted; Persian-only digits apply to strings containing Arabic-script text. Use exact JSON Pointers to exempt intentional technical tokens or brands. Exceptions skip text/template rules but not structural comparison. `--strict` makes warnings fail CI; review warnings and set narrow exceptions before enabling it.

Exit codes: 0 = no errors (warnings allowed unless strict), 1 = audit failure, 2 = invalid input or execution failure.

Example CI step after checkout and Node setup:

```yaml
- name: Verify Persian catalog
  run: node bin/farsispec.js check --source locales/en.json --target locales/fa.json --strict
```

## 4. Test actual application functions

The runtime API tests inputs and exact expected outputs, independent of how your UI looks.

Create a trusted local module (ESM) that imports your actual functions:

```js
import { normalizeDigits, formatJalali, convertRial, pluralCategory } from './your-app.js';
export default {
  normalizeDigits,
  jalaliDate: formatJalali,
  rialToToman: convertRial,
  pluralCategory
};
```

```bash
node bin/farsispec.js contracts --adapter ./app-adapter.mjs --json
node bin/farsispec.js contracts --adapter ./app-adapter.mjs --operations normalizeDigits,jalaliDate
```

The adapter is executable code; only load modules you trust. Adapt these function names to your application. Return strings for every contract. Calendar output is canonical ASCII YYYY/M/D in Tehran; currency output is exact decimal toman with no grouping. If your app intentionally rounds currency, select a different applicable operation rather than changing the expected exact-conversion fixture. Missing functions fail instead of being silently skipped.

Examples: Persian input ۰۹۱۲ must retain its leading zero as 0912; 15 rials equal 1.5 toman under an exact 10:1 conversion contract; 2025-03-20 is 1403/12/30 in the Persian calendar. This currency contract concerns conventional rial/toman conversion, not future redenomination policies. The built-in reference adapter illustrates integration only.

The standalone `calendar` command checks the current runtime's Intl implementation, not your application's own date logic.

## 5. Inspect a real browser

Install Playwright separately in your test project and install Chromium. Use the sample runner or embed the API in your existing browser tests.

```bash
npm install --no-save playwright
npx playwright install chromium
node examples/browser.mjs http://localhost:3000/fa
```

Run only against a local or authorized test environment. The sample tests three widths (360, 768, 1440) and assumes a ready Persian page. For dynamic content, wait for the application's own ready signal before invoking the API.

```js
import { inspectPage, explainIssues } from './src/index.js';
const { issues } = await inspectPage(page, {
  root: 'html', language: 'fa', direction: 'rtl',
  elements: [
    { selector: 'input[type=email]', direction: 'ltr' },
    { selector: '.checkout-title', noOverflow: true }
  ]
});
console.log(explainIssues(issues));
```

Use LTR for email, serial numbers or other machine identifiers when your design requires it; RTL is not correct for every field. Horizontal overflow may be intentional on scrollable components. Set the scope accordingly and test keyboard interaction and screenshots separately.

## 6. Persian engineering essentials

| Concept | Meaning |
| --- | --- |
| fa / fa-IR | Persian language / Iranian Persian locale |
| RTL / LTR | Right-to-left / left-to-right text and layout |
| U+200C | Zero-width non-joiner, used in Persian words such as می‌روم |
| U+06CC / U+06A9 | Persian yeh and kaf, distinct from Arabic code points |
| U+06F0–U+06F9 | Persian display digits; canonical storage often uses ASCII |
| Solar Hijri / Jalali | Iranian calendar, distinct from the Islamic lunar calendar |
| Asia/Tehran | IANA time-zone ID; do not assume UTC midnight |
| rial / toman | Currency units; never silently mix them |

For keyboard and input contracts see [browser scenarios](BROWSER.en.md).

For terminology and pseudo-localization, see the [policy guide](POLICY.en.md).

## 7. Release checklist

- Run catalog audit and investigate errors; classify warnings with a native reviewer.
- Connect adapters to real application code; record which contracts were selected.
- Test important routes, widths, inputs and mixed-direction content in a browser.
- Arrange human review of meaning, tone, accessibility and cultural appropriateness.
- Keep the report and the tested app commit in CI artifacts.

FarsiSpec runs locally by default and does not send catalogs to a translation service. A supplied adapter or browser page may perform its own network requests. JSON reports can contain translation tokens and technical values; treat them as project data. No claim of semantic correctness, support for all message dialects, or full accessibility is made. See [advanced workflows](ADVANCED.en.md) for ICU, baseline and SARIF usage.

<p align="center"><img src="assets/workflow.svg" alt="Engineering workflow" width="100%"></p>
