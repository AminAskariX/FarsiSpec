# Reports and continuous integration

[Home](../README.md) · [فارسی](REPORTS.fa.md)

## Read the results without speaking Persian

Generate the report from your source and Persian catalogs:

```bash
node bin/farsispec.js check --source locales/en.json --target locales/fa.json --json > report.json
node bin/farsispec.js html --current report.json > report.html
node bin/farsispec.js html --current report.json --language fa > report.fa.html
```

Open the HTML file in a browser. It works offline and contains no external fonts, scripts or assets. Filter by severity or search by rule ID, key, or explanation. Each issue includes actionable English and Persian remediation and available expected/actual values. Invisible direction controls are displayed as escaped Unicode code points. Reports contain project data and may contain sensitive text; do not publish them indiscriminately.

The CLI may exit 1 during the audit but still produce a valid report. Exit 2 means invalid input or tool failure; do not interpret this as an audit result.

## Interpret coverage correctly

| Metric | Meaning |
| --- | --- |
| Source strings | Number of string leaves in the source catalog |
| Excluded | Exact paths excluded from text checks by policy |
| Eligible | Source strings minus excluded strings |
| Checked | Eligible strings with a matching string target and no missing non-empty translation |
| Scope coverage | Checked / eligible, as a percentage |
| Clean among checked | Checked strings with no reported issue at that exact path / checked |
| Runtime coverage | Unique executed fixture IDs / selected planned fixtures |

Zero denominators are reported as null, not 100%. The clean percentage is not a grade of translation meaning. Errors at parent paths, extra target keys, and untested behavior may still be important even if checked strings are clean. Missing runtime adapters are unexecuted; exceptions are also not counted as completed fixtures. Inspect the error list as well as coverage.

## Composite GitHub Action

The action is available in this repository. Pin to a reviewed commit SHA; no release tag is required. Example:

```yaml
name: Persian QA
on: [push, pull_request]
permissions:
  contents: read
jobs:
  audit:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: AminAskariX/FarsiSpec@b1cd25c70eff6a88780735f70ae88ddfc4dd6ef2
        id: persian
        with:
          source: locales/en.json
          target: locales/fa.json
          config: farsispec.config.json
          strict: 'false'
          report-dir: farsispec-report
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: persian-audit
          path: farsispec-report/
          if-no-files-found: warn
```

Omit config if you do not have a policy file. The report directory must be new, within the workspace, with an existing parent directory. The action produces report.json, report.html, report.fa.html and report.sarif before applying the gate. Outputs: report, html, errors and warnings. Default strict=false blocks errors only; strict=true also blocks warnings. No report upload is performed by FarsiSpec itself.

The SARIF output includes logical keys and file references; uploading it to GitHub Code Scanning requires separate permissions and repository settings. Marketplace publication and downstream SARIF ingestion have not been verified.

Use a native reviewer for meaning and context. Technical checks cannot replace translation review.

JSON target diagnostics now include exact one-based line and UTF-16 column when the key or array element exists. Missing keys and unsupported source formats remain file-level; no line is invented. SARIF and optional GitHub annotations use those verified positions. Downstream Code Scanning ingestion still requires verification.

Version 0.12 adds exact key/sequence positions for YAML and restricted PHP. PO msgstr locations are emitted when verified against the parsed entry, and XLIFF locations point to existing target tags. Missing or ambiguous keys have no invented line.

## SARIF interoperability

The SARIF compatibility workflow validates both non-empty and empty SARIF reports against the pinned OASIS 2.1.0 schema using a Draft 4 validator. Optional manual upload_fixture sends intentional fixture diagnostics to GitHub Code Scanning with a separate category. Do not enable it unless you want those sample alerts in this repository. Schema validation alone is not proof of successful ingestion. GitHub upload requires the repository's Code Scanning availability and permissions.

Imported coverage now must reconcile totals and percentages. HTML includes actual physical locations, audit scope and browser suite summaries. The active diagnostics filter does not include reviewed suppressed warnings; they remain separately visible.
