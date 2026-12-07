# FarsiSpec Studio

[Home](../README.md) · [فارسی](STUDIO.fa.md)

A functional local graphical workspace for catalog audits. No command-line interaction is necessary after the local server starts.

## Start

```bash
git clone https://github.com/AminAskariX/FarsiSpec.git
cd FarsiSpec
npm install
npm run studio
```

Open http://127.0.0.1:4173 in your browser. Use Ctrl+C in the terminal to stop the server. If the port is busy, run `node bin/farsispec.js studio --port 4174`.

## Audit and review

1. Name your project, choose the source catalog and its Persian counterpart.
2. Optionally select your JSON terminology/format policy.
3. Run audit. Try sample demonstrates missing variables, missing keys and terminology issues without importing any files.
4. Review the error count, warnings, checked strings, exclusions and coverage. Filter diagnostics by severity or search by rule or key. Expand an issue for English and Persian remediation and expected/actual evidence.
5. Export JSON, HTML in the current UI language, or SARIF. Generate a synthetic pseudo catalog while the source remains loaded.

All supported catalog formats use the same engine as the CLI. Read [format limitations](FORMATS.en.md), [policy](POLICY.en.md) and [coverage interpretation](REPORTS.en.md). SARIF uses the target file's basename because a file picker does not disclose repository-relative paths. For CI integration use the CLI or composite Action with the actual repository path.

## Projects and baseline comparison

Check the optional save box to retain a report in browser local storage. Up to 20 recent reports are retained across named projects; raw source and target files are not retained, but diagnostics may contain their text. Local storage quota can prevent saving large reports. Open a previous report, or compare it against the current report. Comparison requires identical source and target file names and a matching canonical configuration hash and engine version. Confirm both reports belong to the same logical project. The hash describes policy, not source content, and cannot prove that the same logical modules were used. Compare only equivalent audit scopes.

History is isolated by browser profile and origin (including port), not a portable database. Export reports for durable storage. Delete selected reports or clear the history. Opening a saved report does not restore original source data.

## Security and privacy

Studio is a single-user local Node server, not a hosted service. It binds only to 127.0.0.1, restricts Host and Origin, checks a session token on API calls, uses a strict CSP, and processes one audit at a time in a bounded Worker. Files are read in the browser and sent only to that loopback server. A single input is limited to 10 MiB in the UI; requests and outputs have additional limits and a 20-second processing timeout. Split very large catalogs into modules.

No external fonts, telemetry or network service is required after installation. Do not reverse-proxy the server, expose it on a LAN, or assume it protects against malicious software on the same computer. Review exported reports before sharing. Neither Studio nor the CLI certifies linguistic meaning.

The interface supports English/LTR, Persian/RTL and system/light/dark themes. Browser automation, application adapters and accessibility scans remain separate APIs/CLI workflows; Studio currently handles catalog data and report comparisons.

Reviewed warning exceptions are displayed separately. See [policy identity](POLICY-V2.en.md).

## Imported evidence and image comparison

Import a previously exported JSON report, including CLI browser suite reports, without rerunning the audit. Planned/completed combinations are displayed separately. Select two local PNG files (up to 7 MiB each) to run the same pixel comparison engine and inspect baseline, current and diff images. Set the SARIF repository path explicitly. Imported reports are not authenticated or fresh audits. Browser launching from Studio is not supported.
