# Reviewed exceptions and report identity

[Home](../README.md) · [فارسی](POLICY-V2.fa.md)

A warning can be intentionally accepted only with an exact rule, JSON Pointer, optional branch, unique ID, reason and UTC expiry date:

```json
{"suppressions":[{"id":"brand-name","rule":"catalog.unchanged","path":"/brand","reason":"Approved product name","expires":"2030-01-01"}]}
```

The exception is valid through its expiry date. Errors cannot be suppressed by this mechanism. Expired, unused or error-matching exceptions create warnings. The original issue and the rationale remain in the suppressed array and HTML/Studio reviewed exceptions section. Coverage uses the raw diagnostic set, so reviewed warnings do not artificially improve the clean-string percentage. Existing ignorePaths remains a separate explicit text-audit exclusion, not a way to suppress structural missing/type diagnostics.

For repeatable evaluation specify asOf in the config (YYYY-MM-DD), otherwise the UTC audit date is used. Do not freeze it in production solely to bypass expiry.

CLI, Action and Studio catalog reports carry source, target, canonical policy hash and engine version. Scoped comparisons refuse differing identities or a scoped/unscoped pair. Legacy unscoped reports can still compare with each other, but cannot prove equivalent scope. Keep the same relative paths and settings, and rerun old source versions under the current engine before comparing across upgrades.

The comparison tracks issue identity, not changes in prose or semantic meaning. Suppression expiry can legitimately introduce a diagnostic. JSON and HTML retain reviewed exceptions; SARIF exports active issues only.
