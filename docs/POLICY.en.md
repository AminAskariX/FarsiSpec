<p align="center"><img src="assets/policy.svg" alt="Glossary, approved terms, consistency" width="100%"></p>

# Terminology and pseudo-localization

[Home](../README.md) · [فارسی](POLICY.fa.md)

## 1. Project-owned glossary

Ask a native reviewer to approve terminology once. Then automate enforcement without requiring every developer to speak Persian.

```json
{
  "consistency": true,
  "glossary": [
    {
      "id": "shopping-cart",
      "source": "cart",
      "preferred": ["سبد خرید"],
      "forbidden": ["کارت"],
      "paths": ["/checkout"],
      "severity": "warning"
    }
  ]
}
```

Save as farsispec.config.json. Use:

```bash
node bin/farsispec.js check --source locales/en.yml --target locales/fa.yml --config farsispec.config.json --json
```

A missing approved term produces glossary.preferred; a forbidden term produces glossary.forbidden. Both include the glossary ID in branch, the affected key and English/Persian remediation. The default severity is warning. Use error only for approved, unambiguous contractual terms. Paths scope rules to a JSON Pointer or its descendants; omit paths to apply globally.

Matching uses NFC, normalized Arabic/Persian yeh and kaf, case-insensitive comparison and equivalent whitespace/ZWNJ. It matches whole terms, not substrings. List permitted inflections explicitly. It does not interpret context, synonyms or ICU branch semantics.

With consistency enabled, identical source strings with different normalized translations produce glossary.inconsistent warnings. Different meanings can justify different translations; ask a reviewer before changing them. The diagnostic shows up to 20 related occurrences. Do not treat this as semantic verification.

## 2. Pseudo-localization before translation

Generate a synthetic stress-test catalog:

```bash
node bin/farsispec.js pseudo --source locales/en.json > locales/fa-test.json
```

This substitutes Latin words with Arabic-script characters, lengthens them, and marks transformed strings with brackets. It retains supported simple variables, printf tokens, markup and HTTP URLs, and parses typed ICU messages structurally. It does not translate. Use only in development, register the pseudo locale with RTL direction, and run browser tests at multiple viewport widths.

For ICU-only catalogs, set messageFormat to icu. For other template dialects, use simple. Validate the output using the original catalog audit before loading it. This is not a full parser for arbitrary HTML or every template dialect; do not generate pseudo catalogs from secrets or non-display identifiers. The output is always JSON.

## 3. Catalog formats

JSON and YAML (.yaml/.yml) can be compared across formats. YAML uses a data-only core schema, rejects duplicate keys, aliases, unsupported tags and unsafe object keys. PO/POT, plain-text XLIFF and restricted PHP arrays are also supported; see [formats](FORMATS.en.md). No PHP source is executed.

The CLI reports input errors with exit code 2. Validate reports before interpreting results.
