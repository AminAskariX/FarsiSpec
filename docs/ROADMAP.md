# Architecture and roadmap

## v0.2.0 — engineering foundation
- Catalog and Unicode checks; stable rule IDs and bilingual remediation.
- Runtime contracts (16 fixtures), adapter interface and CLI.
- Playwright-compatible page inspection with selected element assertions.
- English-first landing documentation and complete bilingual onboarding.
- Original SVG artwork using turquoise, warm brass and Persian geometric motifs.

## Next milestones
1. ICU AST parsing and branch compatibility, rich-text tag/attribute verification, format-specific catalog adapters.
2. Regression baselines and SARIF/GitHub annotations, coverage tracking and explicit suppressions.
3. Browser interaction scenarios, keyboard order, screenshot baselines and accessibility integration.
4. App-specific monetary rounding, calendar parsing round trips and property-based tests.
5. Local graphical report viewer, release packaging and npm publication.

## Boundaries
No linguistic accuracy claims. Browser checks only assess selected measurable properties. No implicit network upload. Scope and exceptions must be explicit. The current module-loading CLI executes trusted local code. A release must have passing CI and reproducible documentation.
