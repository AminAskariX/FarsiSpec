# Advanced workflows

[Home](../README.md) · [فارسی](ADVANCED.fa.md)

## ICU message contracts

FarsiSpec uses the pinned [FormatJS ICU parser](https://github.com/formatjs/formatjs/tree/main/packages/icu-messageformat-parser). It parses both messages as ASTs and compares variable types, multiplicity, formatter styles, nested selects, explicit numeric selectors, rich-text tag nesting and plural pound tokens. For plural messages it permits target-specific categories by comparing new branches against the source other branch, while preserving source branches applicable in Persian. It intentionally does not enforce identical locale-specific categories.

The default mode auto-detects common typed ICU messages. Set `"messageFormat":"icu"` in config to parse every string as ICU (including simple rich-text tags), or `"messageFormat":"simple"` to disable ICU parsing for other template dialects. The parser supports FormatJS-style tags without attributes, not arbitrary HTML. A style mismatch is conservative: review intentional localized formats and exempt a precise key if appropriate. Repeated same-name nested structures are matched by occurrence. The audit checks structure, not semantics.

Example:

```json
{"cart":"{n, plural, one {# item} other {# items}}"}
```
```json
{"cart":"{n, plural, one {# کالا} other {# کالا}}"}
```

Deleting the # token in a branch or removing other fails validation. A variable in one branch cannot silently substitute for one in another.

## Baselines for existing projects

Capture reports for two revisions with identical configuration:

```bash
node bin/farsispec.js check --source locales/en.json --target locales/fa.json --json > before.json
# After changing the app:
node bin/farsispec.js check --source locales/en.json --target locales/fa.json --json > after.json
node bin/farsispec.js diff --baseline before.json --current after.json
```

The check command can exit 1 while still producing a valid report. Store only reviewed baselines. Diff classifies introduced, persisting and resolved issues by rule, key, branch and severity, counting duplicates. It exits 1 for new errors (also warnings with --strict), 2 for invalid input. Changed detail at the same identity is not a new issue. A green diff does not mean all existing errors are fixed.

## SARIF export

```bash
node bin/farsispec.js sarif --current after.json --artifact locales/fa.json > farsispec.sarif
```

The artifact must be a repository-relative path; the export includes logical translation keys and file references, not fabricated line numbers. It exports SARIF 2.1.0 for compatible consumers. GitHub Code Scanning upload requires repository configuration and permissions; it has not yet been verified against a downstream repository. Keep reports private if they contain sensitive project values.

For CI, install dependencies using npm install, then npm test. Use the audit command as a gate, or the diff command for gradual cleanup. Do not ignore exit code 2.

## Lingui numeric rich text

Auto mode recognizes numeric component tags inside typed ICU messages (e.g. <0>... </0>). Set messageFormat to lingui to check numeric component tags in otherwise simple messages too. Numeric paired and standalone tags are mapped to collision-free internal tag names before AST comparison. This covers common Lingui component syntax, not the full application compiler. Explicit icu mode retains the original strict parser. Pseudo-localization of typed ICU containing numeric components is rejected explicitly until a reversible serializer is available.
