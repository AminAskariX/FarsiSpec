# Architecture and roadmap

## Implemented through v0.7.0

- v0.2: Catalog, Unicode, runtime contracts and bilingual diagnostics.
- v0.3: ICU AST, regression baselines, SARIF export.
- v0.4: Terminology policy, consistency, pseudo-localization, YAML.
- v0.5: Coverage, offline HTML reports and composite GitHub Action.
- v0.6: PO/POT (two-slot), plain XLIFF, restricted PHP, real browser interaction.
- v0.7: HTML fragment contracts, axe-core accessibility and mixed-direction assertions.

## Remaining work before 1.0

| Milestone | Acceptance criteria |
| --- | --- |
| Local workspace UI | Import source/target/config locally, run audits, inspect/filter results, export reports, bilingual RTL/LTR UI; no implicit network upload. |
| Browser orchestration | Multi-route viewport/scenario configuration, explicit readiness, screenshots and visual regression, failure artifacts, Firefox/WebKit coverage where supported. |
| Format fidelity | XLIFF inline codes and states; locale-aware Gettext plural contracts; duplicate JSON detection; verify realistic framework exports. |
| Locale behavior | Jalali parsing round trips, leap-year/property-based tests, configurable monetary rounding, Persian sorting/search/input policies. |
| Policy and diagnostics | Reviewed suppressions with rationale, baseline config/scope identity, source locations, GitHub annotations, verified SARIF ingestion. |
| Accessibility | Manual-review workflow, shadow DOM/iframe scope, screen-reader test guidance; no automated compliance guarantee. |
| MCP | Read-only local audit tools with bounded inputs and no arbitrary execution, documented setup and protocol tests. |
| Documentation site | Bilingual, responsive, searchable examples and accessible graphics; build/deploy verification. |
| Release engineering | Dependency lockfile, reproducible installation, security and performance benchmarks, real-project acceptance tests, package contents and release workflow. |
| Distribution | Version tags and GitHub Releases, npm publication, Marketplace listing if authorized; verify downstream installations. |

Prioritize local workspace, format fidelity and release engineering. Remaining milestones are planned, not claims of completed work.

## Boundaries

No linguistic accuracy claims. Browser checks only assess selected measurable properties. No implicit network upload. Scope and exceptions must be explicit. The module-loading CLI executes trusted local code. A release must have passing CI and reproducible documentation.
