# Architecture and roadmap

## Implemented through v0.11.0

- v0.2: Catalog, Unicode, runtime contracts and bilingual diagnostics.
- v0.3: ICU AST, regression baselines, SARIF export.
- v0.4: Terminology policy, consistency, pseudo-localization, YAML.
- v0.5: Coverage, offline HTML reports and composite GitHub Action.
- v0.6: PO/POT (two-slot), plain XLIFF, restricted PHP, real browser interaction.
- v0.7: HTML fragment contracts, axe-core accessibility and mixed-direction assertions.

- v0.8: Local Studio catalog workspace, optional report history and scope-matched comparison, duplicate JSON detection, eleven opt-in locale fixtures.

- v0.9: Reviewed warning exceptions, scoped baselines, multi-browser multi-route visual suite, selected XLIFF codes and sampled locale property tests.

- v0.10: Read-only stdio MCP, GitHub annotations with exact JSON target locations, Studio report import and PNG comparison, four framework-shaped catalog examples.

- v0.11: Static bilingual docs portal, search and real sample reports; restricted Gettext plural-policy check, Persian sorting contracts, benchmark and release checks.

## Remaining work before 1.0

| Milestone | Acceptance criteria |
| --- | --- |
| Studio expansion | Portable full project bundles, richer issue comparison, runtime/browser orchestration UI; verify larger files and accessibility. |
| Browser orchestration | Studio integration, authentication test fixtures, richer scenario orchestration and platform/font baseline metadata. |
| Format fidelity | Remaining XLIFF inline codes and full workflow states; additional Gettext plural expressions and one-slot structural audit; verify realistic framework exports. |
| Locale behavior | Broader year range, independent calendar fixtures, configurable application rounding and independent collation fixtures. |
| Policy and diagnostics | Exact locations for non-JSON formats, verified SARIF ingestion; improve legacy ignore-path review. |
| Accessibility | Manual-review workflow, shadow DOM/iframe scope, screen-reader test guidance; no automated compliance guarantee. |
| MCP | Verify third-party client setups; consider remote transport only with explicit authentication and security review. |
| Documentation site | Public deployment and accessibility review; online sample already uses precomputed reports. |
| Release engineering | Real-project acceptance tests, independent security review and publication authorization. Initial dependency advisories remediated; repeat the audit at release. Lockfile and npm ci added. Benchmark and package verification workflows added. |
| Distribution | Version tags and GitHub Releases, npm publication, Marketplace listing if authorized; verify downstream installations. |

Prioritize documentation portal, realistic application acceptance, format fidelity and release engineering. Remaining milestones are planned, not claims of completed work.

## Boundaries

No linguistic accuracy claims. Browser checks only assess selected measurable properties. No implicit network upload. Scope and exceptions must be explicit. The module-loading CLI executes trusted local code. A release must have passing CI and reproducible documentation.
