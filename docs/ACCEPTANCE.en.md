# Real project acceptance

[Home](../README.md) · [فارسی](ACCEPTANCE.fa.md)

FarsiSpec checks actual translation data from pinned, public GitHub commits. It never executes application code, modifies upstream repositories or treats all diagnostics as proven translation mistakes.

```bash
npm ci
npm run acceptance
```

The acceptance runner fetches four catalog pairs at immutable revisions, parses and audits them, checks coverage, then deliberately removes a shared translated key in memory and requires a missing-key error. The original catalogs are not changed. JSON, HTML, SARIF and summary artifacts are written to acceptance-results. Network access to raw.githubusercontent.com is required; the normal catalog engine works offline.

| Project and pinned revision | Pair | Purpose |
| --- | --- | --- |
| [MyIP](https://github.com/AminAskariX/MyIP/tree/6b06f15ea32e27057878fec9893b2b6dc89231dc) | frontend/locales/en.json → fa.json | Large real JSON tree |
| [Speedtest Tracker](https://github.com/AminAskariX/speedtest-tracker/tree/cb31c4a27aa0da5f9c3ca68ad585a5c02783744c) | lang/en/general.php → lang/fa/general.php | Laravel literal PHP |
| Same Speedtest revision | lang/en/auth.php → lang/fa/auth.php | Authentication placeholders |
| [Beszel](https://github.com/henrygd/beszel/tree/4c8b62b42ead4f6440a16eaca4c0d97d13ebf0a2) | internal/site/src/locales/en/en.po → fa/fa.po | Real Gettext/Lingui catalog |

## Initial measured run

[Acceptance workflow](https://github.com/AminAskariX/FarsiSpec/actions/runs/47804577162), December 7, 2026:

| Catalog | Source strings | Checked | Errors | Warnings | Injected missing key |
| --- | ---: | ---: | ---: | ---: | --- |
| MyIP | 1994 | 1178 | 882 | 38 | Detected |
| Speedtest general | 93 | 93 | 0 | 5 | Detected |
| Speedtest auth | 4 | 4 | 0 | 0 | Detected |
| Beszel | 551 | 550 | 5 | 0 | Detected |

MyIP findings include 816 empty target strings, 66 placeholder mismatches and 38 unchanged Latin strings. Some diagnostics refer to the same entry. Beszel includes four ICU syntax diagnostics and one empty string; its Lingui message dialect and parser compatibility require human review. Speedtest general warnings are unchanged Latin text, which may be legitimate. These counts describe the pinned files under the selected engine configuration, not current project health or semantic accuracy. Acceptance means parsing, auditing and mutation detection worked, not that every catalog passed.

The workflow is an engineering regression test. It does not claim that the applications themselves, their rendered pages, all framework exports, or all translations have been validated.

## Candidate stabilization follow-up

On the same pinned Beszel catalog pair, the numeric-rich-text ICU compatibility fix reduced five reported errors to one empty translation. Four syntax findings were caused by common Lingui numeric component tags; no upstream translation was modified. See CI run 47807234049. This is a targeted dialect fix, not a proof of semantic correctness.

## Real-catalog runtime rendering

The Real catalog runtime rendering workflow retrieves two numeric-rich-text messages from the pinned Beszel source and Persian catalog, compiles their translations with the Lingui 5.4.1 message compiler, renders them with Lingui React and React 19.1.2, and inspects the actual resulting DOM in Chromium. Values 0, 1, 2 and 12 exercise plural rendering and component interpolation. The original catalogs are not changed. This is an isolated runtime rendering fixture using actual project messages, not a build or end-to-end test of the full Beszel application. Test-only dependencies are not shipped with FarsiSpec.

## Laravel runtime acceptance

The second runtime job uses the pinned Speedtest Tracker auth and general catalogs. FarsiSpec reads the PHP as literal data and passes JSON to PHP; the downloaded PHP files are never executed. The test-only Illuminate Translation component (13.44.1) loads the data with ArrayLoader, checks every source key against its actual Persian runtime value, interpolates the throttle message for 0/1/2/12, and verifies fallback and unknown-key behavior. This is the framework's translation runtime, not a full Laravel/Filament application deployment.
