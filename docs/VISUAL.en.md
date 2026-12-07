# Browser suites and visual regression

[Home](../README.md) · [فارسی](VISUAL.fa.md)

Run against an authorized, deterministic test application, never a production checkout. Install Playwright separately:

```bash
npm install --no-save playwright@1.56.1
npx playwright install chromium firefox webkit
```

Copy [examples/browser-suite.json](../examples/browser-suite.json) and adjust the origin, route paths and readiness selectors. A suite may include up to 20 routes, 6 viewport profiles and 3 engines, with at most 120 combinations. Each run uses a fresh browser context with fa-IR locale, Tehran timezone, device scale 1, light color scheme and reduced motion.

```json
{
  "baseUrl": "http://127.0.0.1:8000",
  "engines": ["chromium", "firefox", "webkit"],
  "viewports": [{"id":"mobile","width":360,"height":800}],
  "routes": [
    {
      "id": "home",
      "path": "/",
      "ready": "main",
      "layout": {"language":"fa","direction":"rtl"},
      "visual": {"channelTolerance":8,"maxChangedPercent":0.1}
    }
  ]
}
```

A route can also have mixed (mixed direction contracts), accessibility (true or options), and scenario (interaction steps). Navigation must end on the configured origin. The test application can still load external resources; use a trusted environment and deterministic fixtures. No arbitrary application URLs are exposed through Studio.

## Record and review

```bash
node bin/farsispec.js browser --config suite.json --output initial-run --visual-baseline reviewed-baselines --record --json > initial.json
```

The output and baseline directories must be new (existing parent directories required). Record is explicit and does not overwrite existing baselines. Review the PNGs and diagnostics before committing the baseline; recording does not certify the page. A schema-2 manifest records the configuration hash, OS platform, CPU architecture and actual browser version for each engine. Set optional environmentLabel (up to 160 characters) to identify a reviewed font/OS image or CI container; the label is not an automatic font fingerprint. A platform or label mismatch rejects comparison; a browser-version mismatch fails that engine without comparing its pixels. Schema-1 baselines require explicit re-recording and review. Changing the suite config requires a new reviewed baseline. Maintain the same origin, browser version, fonts, OS, locale, test data and viewport when comparing.

## Compare

```bash
node bin/farsispec.js browser --config suite.json --output next-run --visual-baseline reviewed-baselines --json > next.json
```

Each route/viewport/engine combination is reported separately. Screenshots are taken after the configured checks and interactions. The pixel algorithm compares RGBA channels; a pixel changes if any channel differs by more than channelTolerance. changedPercent is changed pixels divided by all pixels. maxChangedPercent controls the gate. Dimension mismatch fails. Diff images highlight changed pixels in red; failures may have separate failure PNGs. Missing baseline is an error, never a pass.

The planned/completed matrix counts are independent from issue counts. Browser launch, missing readiness selectors and incomplete scenarios fail explicitly. This is pixel-based regression, not semantic UI understanding or visual accessibility certification. Animation, time, network and font differences may cause false positives. Do not store screenshots containing sensitive data.

The CI workflow runs the same deliberate regression fixture on Chromium, Firefox and WebKit. Studio can run operator-configured local suites; the same baseline checks apply.

## Test-only authenticated routes

A route may define setup: {path, ready, scenario}. The runner first navigates to that same-origin path, waits for ready, runs up to 30 explicit setup steps, then navigates to the protected route in the same fresh context. New click and expectVisible actions support form submission and readiness. Any setup issue blocks the route; setup failure details are generic rather than echoing entered values. Use only disposable test credentials and a synthetic local app; config and screenshots are not secret stores. Do not use production accounts. Each route starts a new context.
