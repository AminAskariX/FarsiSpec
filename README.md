<p align="center"><img src="docs/assets/hero.svg" alt="FarsiSpec — Persian localization engineering" width="100%"></p>

<p align="center">
  <a href="docs/README.fa.md">راهنمای فارسی</a> ·
  <a href="docs/README.en.md">English guide</a> ·
  <a href="docs/ROADMAP.md">Roadmap</a> ·
  <a href="https://github.com/AminAskariX/FarsiSpec/actions"><img alt="CI" src="https://github.com/AminAskariX/FarsiSpec/actions/workflows/ci.yml/badge.svg"></a>
</p>

# FarsiSpec

**Release candidate: 1.0.0-rc.4 (source; not published to npm).**

**Test Persian localization without having to read Persian.**

FarsiSpec is an open-source toolkit for detecting technical localization regressions in translation catalogs, application functions and rendered pages. It explains each supported problem in English and Persian, with a precise location and a practical remediation. It is not a machine translator or proof of linguistic accuracy.

<p align="center"><img src="docs/assets/workflow.svg" alt="Catalog, runtime, browser, report" width="100%"></p>

## Install a checked release candidate

Download the `checked-release-package` artifact from a successful [Release readiness workflow](https://github.com/AminAskariX/FarsiSpec/actions/workflows/release-check.yml) on the exact candidate commit. Unzip it, verify `SHA256SUMS`, then install the `.tgz` locally in your project:

```bash
npm install -D ./farsispec-1.0.0-rc.4.tgz
npx farsispec --help
```

This does not require the package to exist on npm. For library consumers, FarsiSpec exports an ESM API with TypeScript declarations. See [installation and API](docs/INSTALL.en.md) · [نصب و API](docs/INSTALL.fa.md).

## Quick start

Requires Node.js 20+. Install the pinned parser dependencies with npm.

```bash
git clone https://github.com/AminAskariX/FarsiSpec.git
cd FarsiSpec
npm ci
npm test
node bin/farsispec.js check --source fixtures/en.json --target fixtures/fa.json --json
node bin/farsispec.js contracts --adapter examples/app-adapter.mjs
```

The catalog fixture deliberately fails. The adapter is a reference implementation, **not an audit of your app**. Connect your own functions for meaningful runtime results. Use `npm link` to install locally; npm registry publication is not yet available.

## FarsiSpec Studio

Run a local, bilingual graphical workspace for catalog audits, project report history, baseline comparison and exports:

```bash
npm run studio
```

Open http://127.0.0.1:4173. [Studio guide](docs/STUDIO.en.md) · [راهنمای استودیو](docs/STUDIO.fa.md).

## Browser and visual suites

Record and review screenshots, then compare multi-route and multi-viewport tests in Chromium, Firefox and WebKit. [Visual suite guide](docs/VISUAL.en.md) · [راهنمای فارسی](docs/VISUAL.fa.md).

[Reviewed exceptions and baseline identity](docs/POLICY-V2.en.md) · [استثناهای بازبینی‌شده](docs/POLICY-V2.fa.md).

## AI agent integration

Run `node bin/farsispec.js mcp` with a compatible local stdio MCP client. [MCP guide](docs/MCP.en.md) · [راهنمای MCP](docs/MCP.fa.md). [Framework examples](examples/frameworks/README.md).

## Documentation portal

Build the static bilingual portal with `npm run docs:build` (output: `dist/docs`). It includes full-text guide search and real precomputed audit examples. [Portal guide](docs/PORTAL.en.md) · [راهنمای پرتال](docs/PORTAL.fa.md).

## Real project acceptance

The regression suite audits four pinned catalog pairs from MyIP, Speedtest Tracker and Beszel and checks injected missing-key detection. [Results and reproduction](docs/ACCEPTANCE.en.md) · [آزمون پذیرش](docs/ACCEPTANCE.fa.md).

## What you can verify

| Layer | Coverage |
| --- | --- |
| Terminology | Project glossary, approved/forbidden terms, consistency warnings |
| Pseudo-locale | Synthetic Arabic-script expanded strings for pre-translation layout testing |
| Catalog | JSON/YAML/PO/POT/XLIFF (selected inline codes)/restricted PHP, duplicate JSON keys, missing keys, data types, empty translations, simple interpolation, positional printf order, nested ICU AST and opt-in HTML structure contracts |
| Unicode | Arabic/Persian code points, NFC, half-space placement, invisible and bidi controls |
| Runtime | 16 default + 14 opt-in reproducible fixtures for digit normalization, Jalali dates, Tehran midnight, currency conversion and plural categories |
| Browser | Computed direction, language metadata, viewport overflow, keyboard, input, mixed-direction and automated accessibility contracts via a Playwright-compatible Page |
| Reporting | Bilingual guidance, JSON, interactive offline HTML, SARIF, explicit scope coverage and scoped regression baselines and reviewed warning exceptions |
| CI | Composite GitHub Action with artifacts and configurable gate |

For search, monetary rounding and civil date parsing contracts, see [extended locale policies](docs/LOCALE.en.md) · [قراردادهای اجرایی تکمیلی](docs/LOCALE.fa.md).

For HTML and accessibility checks, see [accessibility guide](docs/ACCESSIBILITY.en.md) · [راهنمای دسترس‌پذیری](docs/ACCESSIBILITY.fa.md).

For supported catalog formats and interaction scenarios, see [formats](docs/FORMATS.en.md) · [browser contracts](docs/BROWSER.en.md) · [فرمت‌ها](docs/FORMATS.fa.md) · [تعاملات مرورگر](docs/BROWSER.fa.md).

For HTML reports, coverage and the composite Action, see [reports & CI](docs/REPORTS.en.md) · [راهنمای گزارش‌ها](docs/REPORTS.fa.md).

For terminology and pseudo-localization, see [policy guide](docs/POLICY.en.md) · [راهنمای سیاست واژگان](docs/POLICY.fa.md).

For baseline comparisons, ICU settings and SARIF, see [advanced workflows](docs/ADVANCED.en.md) · [راهنمای پیشرفته](docs/ADVANCED.fa.md).

Start with the [English step-by-step guide](docs/README.en.md) or [راهنمای جامع فارسی](docs/README.fa.md). For contributors: [architecture and roadmap](docs/ROADMAP.md).

## فارسی

فارسی‌اسپک ابزار مهندسی کنترل کیفیت فارسی‌سازی است؛ خطاهایی را پیدا می‌کند که با نگاه کردن به صفحه لزوماً قابل تشخیص نیستند. راهنمای هر خطا به انگلیسی و فارسی ارائه می‌شود. اعتبار معنایی، لحن و کیفیت ترجمه همچنان به بازبینی انسانی نیاز دارد.

MIT · طراحی و برنامه‌نویسی: م. امین عسکری | AminAskariX.ir

Manual review: [English](docs/MANUAL-REVIEW.en.md) · [فارسی](docs/MANUAL-REVIEW.fa.md).

Contributing: [CONTRIBUTING.md](CONTRIBUTING.md) · Security reports: [SECURITY.md](SECURITY.md).

Security model: [English](docs/SECURITY.en.md) · [فارسی](docs/SECURITY.fa.md).
