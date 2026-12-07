# Roadmap

## Phase 1 — deterministic core (initial implementation)
Catalog schema and placeholder checks, Unicode controls, Jalali boundary fixtures, CLI/JSON, CI.

## Phase 2 — browser regression engine
Playwright adapter, route/state scenarios, keyboard order, mixed-direction fields, computed overflow at multiple viewports, mirrored layout assertions, screenshot baselines with explicit review. Avoid automatic claims about semantic translation quality.

## Phase 3 — runtime contracts
ICU AST comparison, Persian plural rules, reversible Gregorian/Jalali parsing, timezone and leap-day property tests, monetary rounding and rial/toman contracts, Persian/Latin digit input and validation. Test actual app adapters, not just Intl.

## Phase 4 — distribution
Vue 3 + TypeScript bilingual dashboard, portable reports, GitHub Action, npm publishing, static demo, optional MCP integration. Keep checks local by default; no upload of translation catalogs.

## Quality gates
Known failing fixtures, passing fixtures, deterministic JSON output, CI matrix and documented false-positive suppression. No release claims until verified.
