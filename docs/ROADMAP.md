# Architecture and roadmap

## Implemented through v0.8.0

- v0.2: Catalog, Unicode, runtime contracts and bilingual diagnostics.
- v0.3: ICU AST, regression baselines, SARIF export.
- v0.4: Terminology policy, consistency, pseudo-localization, YAML.
- v0.5: Coverage, offline HTML reports and composite GitHub Action.
- v0.6: PO/POT (two-slot), plain XLIFF, restricted PHP, real browser interaction.
- v0.7: HTML fragment contracts, axe-core accessibility and mixed-direction assertions.

- v0.8: Local Studio catalog workspace, optional report history and scope-matched comparison, duplicate JSON detection, eleven opt-in locale fixtures.

## Remaining work before 1.0

| Milestone | Acceptance criteria |
| --- | --- |
| Studio expansion | Portable project/report imports, richer issue comparison, user-selectable SARIF path, runtime/browser orchestration UI; verify larger files and accessibility. |
| Browser orchestration | Multi-route viewport/scenario configuration, explicit readiness, screenshots and visual regression, failure artifacts, Firefox/WebKit coverage where supported. |
| Format fidelity | XLIFF inline codes and states; locale-aware Gettext plural contracts; verify realistic framework exports. |
| Locale behavior | Jalali round-trip property tests, broader year range, configurable application rounding and Persian sorting policies. |
| Policy and diagnostics | Reviewed suppressions with rationale, baseline config/scope identity, source locations, GitHub annotations, verified SARIF ingestion. |
| Accessibility | Manual-review workflow, shadow DOM/iframe scope, screen-reader test guidance; no automated compliance guarantee. |
| MCP | Read-only local audit tools with bounded inputs and no arbitrary execution, documented setup and protocol tests. |
| Documentation site | Bilingual, responsive, searchable examples and accessible graphics; build/deploy verification. |
| Release engineering | Dependency lockfile, reproducible installation, security and performance benchmarks, real-project acceptance tests, package contents and release workflow. |
| Distribution | Version tags and GitHub Releases, npm publication, Marketplace listing if authorized; verify downstream installations. |

Prioritize browser orchestration, MCP, format fidelity and release engineering. Remaining milestones are planned, not claims of completed work.

## Boundaries

No linguistic accuracy claims. Browser checks only assess selected measurable properties. No implicit network upload. Scope and exceptions must be explicit. The module-loading CLI executes trusted local code. A release must have passing CI and reproducible documentation.
