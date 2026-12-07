# FarsiSpec

A deterministic Persian localization regression toolkit. Audit JSON catalogs, placeholders, Unicode and Jalali boundary fixtures. Designed for CI; no runtime dependencies.

Run with Node.js 20+:
```bash
npm test
node bin/farsispec.js check --source fixtures/en.json --target fixtures/fa.json --json
```
The sample intentionally fails because a placeholder is missing. Exit codes: 0 pass, 1 audit failure, 2 input/runtime error. Use --strict to fail on warnings. The default calendar audit checks the runtime Intl implementation, not an external app.

Complex ICU parsing, browser checks, web UI and npm publishing are planned, not shipped. MIT.
