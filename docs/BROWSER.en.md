# Browser interaction contracts

[Home](../README.md) · [فارسی](BROWSER.fa.md)

Use a real Playwright Page in an authorized test environment. Install Playwright separately. FarsiSpec does not launch browsers or navigate in the scenario API; it works on the page you supply. Never run interaction scenarios against production checkout or accounts.

```js
import {inspectScenario, explainIssues, report, toHtml} from 'farsispec';
const result = await inspectScenario(page, {
  id: 'persian-phone-input',
  steps: [
    {action: 'focus', selector: '#phone'},
    {action: 'fill', selector: '#phone', value: '۰۹۱۲'},
    {action: 'expectValue', selector: '#phone', value: '0912'},
    {action: 'expectDirection', selector: '#phone', value: 'ltr'},
    {action: 'tab', selector: '#next'},
    {action: 'tab', selector: '#phone', reverse: true}
  ]
});
console.log(explainIssues(result.issues));
const html = toHtml(report(result.issues));
```

Supported actions: focus, fill, press, tab, expectValue, expectFocus, expectText, expectDirection. The tab selector is the expected destination, not the element to focus before pressing Tab. Keyboard order should follow the logical interaction flow, not simply reverse due to RTL.

Assertions use exact values; focus is compared against the active element in the document (shadow DOM is not covered). A failed assertion is recorded; execution exceptions stop later steps. The result lists planned and executed steps. Inputs are synthetic: do not use passwords or personal data in reports. Selectors must resolve uniquely, and the caller must arrange page readiness and any asynchronous state transitions.

The example expects ASCII digits in an input because that is its application contract. Other apps may normalize only at submit time; choose a contract that matches your design. The included integration test runs real Chromium with Persian digits, keyboard focus, direction and interactive report filtering.

For mixed-direction identifiers and automated accessibility checks, see [accessibility](ACCESSIBILITY.en.md).
