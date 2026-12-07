# Architecture and roadmap

## v0.2.0 — engineering foundation
- Catalog and Unicode checks; stable rule IDs and bilingual remediation.
- Runtime contracts (16 fixtures), adapter interface and CLI.
- Playwright-compatible page inspection with selected element assertions.
- English-first landing documentation and complete bilingual onboarding.
- Original SVG artwork using turquoise, warm brass and Persian geometric motifs.

## v0.3.0 — structural regression foundation
- FormatJS ICU AST comparison, branch-specific diagnostics, simple rich-text tag and formatter checks.
- Multiset baseline comparison and SARIF 2.1.0 export (downstream upload not verified).
- Pinned Ubuntu 24.04 for Chromium CI.

## v0.4.0 — terminology and pre-translation stress testing
- Project glossary, consistency checks, pseudo-localization, YAML catalogs.

## v0.5.0 — reports and CI
- Explicit catalog and runtime scope coverage, bilingual offline interactive HTML reports.
- Composite GitHub Action, report artifacts and passing/failing integration fixtures.

## Next milestones
1. PO/XLIFF adapters, safe PHP catalog ingestion, HTML attribute verification.
2. GitHub annotations and downstream upload verification, policy-aware baseline identities and explicit suppressions.
3. Browser interaction scenarios, keyboard order, screenshot baselines and accessibility integration.
4. App-specific monetary rounding, calendar parsing round trips and property-based tests.
5. Browser scenario runner, live graphical workspace, release packaging and npm publication.

## Boundaries
No linguistic accuracy claims. Browser checks only assess selected measurable properties. No implicit network upload. Scope and exceptions must be explicit. The current module-loading CLI executes trusted local code. A release must have passing CI and reproducible documentation.
