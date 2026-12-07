# Catalog formats and migration

[Home](../README.md) · [فارسی](FORMATS.fa.md)

FarsiSpec reads UTF-8 data and converts supported files to a common catalog model. Unsupported syntax fails with exit code 2 rather than silently discarding data.

| Format | Supported scope |
| --- | --- |
| JSON | Nested objects and arrays, duplicate decoded keys rejected |
| YAML | Data-only core schema, no aliases or custom tags |
| PO / POT | Gettext context and msgid identity; singular, two-slot and explicitly declared one-slot plural messages |
| XLIFF 1.2 / 2.0 / 2.1 | Source/target segments and selected inline codes with stable IDs |
| PHP | Literal associative arrays returned by a translation file, nested string values |

## Gettext

```bash
node bin/farsispec.js check --source messages.pot --target fa.po --json
```

Source text is read from msgid and msgid_plural, regardless of msgstr in the source. Target text comes from msgstr. Contexts are retained. Fuzzy target messages are treated as untranslated. Plural comparison supports two slots and checks each slot against its corresponding source message; it does not evaluate arbitrary Plural-Forms expressions. This is a conservative structural audit, not a proof of locale-specific Gettext plural semantics. Catalogs with more than two target slots are rejected. An explicit one-slot target with nplurals=1; plural=0 is normalized to both source branches so both source variants are checked against the same translation. The parser validates plural headers; provide a concrete two-form Plural-Forms header when auditing plural entries, including a POT with a placeholder header.

## XLIFF

```bash
node bin/farsispec.js check --source en.xlf --target fa.xlf --json
# Or audit both sides of one bilingual document:
node bin/farsispec.js check --source fa.xlf --target fa.xlf --json
```

Use the same file and unit identifiers in both files. XLIFF 2 segments are keyed by ID (or positional index when absent). Supported inline codes: XLIFF 1.2 g, x, ph, bpt, ept and it; XLIFF 2.x pc and empty ph/sc/ec, all with IDs. Their order, nesting and technical attributes are compared conservatively. XLIFF 1.2 native code text is preserved as opaque data. Nested native code bodies, other inline code types, alternative translations and ignorable segments remain unsupported. Explicit initial, new and needs-translation states are treated as untranslated. Other workflow states are not fully validated. Internal markers appear in normalized JSON/pseudo output; use a format-aware converter to recreate XLIFF. DTDs are rejected. The reader does not implement full XLIFF schema validation or workflow state validation.

## PHP (Laravel-style translation files)

```php
<?php
return [
    'checkout' => [
        'total' => 'Total: :amount',
    ],
];
```

```bash
node bin/farsispec.js check --source lang/en/shop.php --target lang/fa/shop.php
```

Only literal quoted string keys and values, nested associative arrays, array(...) syntax, comments and supported escapes are accepted. Variables, expressions, includes, calls, interpolation and executable statements are rejected. PHP is never executed. Numeric keys and non-string leaf values are not supported in this restricted reader.

The pseudo command emits JSON, not the original file format. Use a converter to import that test data into another localization system. Keep separate catalog pairs for each logical module. Cross-format comparisons are meaningful only when the extracted key models match.

## Explicit Gettext integer plural policy

Run `node bin/farsispec.js gettext --target fa.po --plural-policy persian --json` to check a catalog containing plural messages. The Persian two-form policy recognizes common exact expressions equivalent to n > 1 for nonnegative integers; zero and one select the first slot. `singular-only` and `single` are explicit alternatives for other project conventions. Expressions outside the restricted whitelist are rejected as policy mismatches, never evaluated. No plural entries is reported as not applicable. This check is separate from the existing two-slot source/target catalog audit. See [WordPress Persian plurals discussion](https://make.wordpress.org/polyglots/2024/04/16/persian-plurals/).

Separate code markers are compared exactly between source and target; the supported pair references are additionally checked within the unit; this is not full XLIFF schema validation. YAML scalar string keys and sequence items and restricted PHP string keys now have exact diagnostic locations, in addition to JSON. PO positions are mapped to verified msgstr directives where the quoted syntax is unambiguous. XLIFF positions identify the target opening tag. Missing or ambiguous positions remain file-level. XLIFF 2 originalData references are resolved within the unit and their text and attributes compared as opaque technical data; unresolved or nested references fail closed. XLIFF 2 sc/ec pairs may span segments within one unit, with separate source and target state. XLIFF 1.2 bpt/ept supports explicit rid and conservative implicit pairing. Unknown, repeated or unclosed references, duplicate file/unit identities and unsupported unit hierarchy fail closed. Isolated codes, copyOf and full schema/workflow validation remain unsupported.

XLIFF readers enforce bounds on expanded normalized text, inline code size and opaque native/originalData text to limit repeated-reference amplification. These limits apply before the audit stage.
