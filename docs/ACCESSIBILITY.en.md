<p align="center"><img src="assets/accessibility.svg" width="100%" alt="Structure, direction, accessibility"></p>

# HTML, bidirectional text and accessibility

[Home](../README.md) · [فارسی](ACCESSIBILITY.fa.md)

You do not need to read Persian to verify the technical contracts in this guide. A human reviewer must still evaluate meaning, reading order in context, pronunciation and usability.

## 1. HTML translation contracts

Configure the exact JSON Pointers containing HTML fragments:

```json
{"htmlPaths":["/help/link","/checkout/notice"]}
```

Or call the API directly:

```js
import {auditMarkup} from 'farsispec';
const issues = auditMarkup(
  '<a href="/help" title="Help"><b>Read</b></a>',
  '<a href="/help" title="راهنما"><b>بخوانید</b></a>'
);
```

The example preserves the link target and tag nesting while translating prose and the title attribute. The parser detects syntax errors, missing explicit non-void closing tags, changed nesting and changed technical attributes. Text attributes title, alt, aria-label, aria-description and placeholder may change in value but must preserve presence and empty/non-empty status. Attribute order does not matter. Other attributes are compared exactly, including href, src, id, class and dir.

The rule is opt-in and deliberately conservative: intentional changes in markup structure or localized links need explicit project policy. HTML permits some omitted end tags, but this contract requires explicit closing for non-void elements. The tool parses HTML without executing it; it does not sanitize HTML, validate URLs, detect all browser error recovery, or certify safe content. Complex ICU rich-text syntax uses the separate ICU parser. Do not select plain-text strings as HTML paths.

## 2. Mixed-direction identifiers

Persian pages often contain left-to-right tracking codes, emails and product IDs. Direction and isolation are different properties. An LTR code embedded in RTL prose may need its own bidi boundary.

```html
<p lang="fa" dir="rtl">کد رهگیری: <bdi id="tracking" lang="en" dir="ltr">AB-123</bdi></p>
```

```js
import {inspectMixedDirection} from 'farsispec';
const result = await inspectMixedDirection(page, [
  {selector:'#tracking', direction:'ltr', isolated:true, language:'en'}
]);
```

The API checks unique selector matches, computed direction, isolation CSS and inherited language metadata. Choose language based on the content (an identifier itself need not have an English language tag). It does not infer a visually correct reading order or inspect shadow trees. This is an explicit contract, not an instruction to force all fields LTR or to wrap every foreign word.

## 3. Automated accessibility

Install Playwright separately and supply an authorized, fully loaded test Page:

```js
import {inspectAccessibility, report, toHtml} from 'farsispec';
const r = await inspectAccessibility(page, {
  tags: ['wcag2a','wcag2aa','wcag21a','wcag21aa']
});
console.log(r.summary);
console.log(toHtml(report(r.issues)));
```

FarsiSpec runs a pinned axe-core script on the supplied page. Confirmed violations produce errors with the axe rule ID, element target and remediation reference. Incomplete checks generate warnings requiring manual review. Counts of passed, violated, incomplete and inapplicable rules are separate. Optional root restricts the scope; a missing root fails. CSP or browser errors may prevent execution and must be treated as tool errors.

Supported tags include wcag22aa and best-practice as opt-in. Passing an automated scan does not establish WCAG conformance. Manual keyboard, screen reader, reading order, contrast in all states and assistive-technology tests remain necessary. Run with synthetic data; reports may contain element selectors or diagnostic text.

The Chromium integration test validates an accessible label and an isolated identifier, then deliberately removes the label and breaks the direction contract.
