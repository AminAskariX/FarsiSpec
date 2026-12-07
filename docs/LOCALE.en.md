# Extended Persian runtime policies

[Home](../README.md) · [فارسی](LOCALE.fa.md)

The original 16 fixtures remain the default for backwards compatibility. Eleven new fixtures are opt-in:

```bash
node bin/farsispec.js contracts --adapter examples/app-adapter.mjs --operations normalizeSearch,roundToman,parseJalaliCivil
```

The example adapter demonstrates reference behavior; replace its functions with actual application functions.

- **normalizeSearch**: NFC, Arabic yeh/kaf replacement, ASCII digit normalization, Arabic vowel-mark/tatweel removal, whitespace/ZWNJ folding and Latin lowercasing. Only for a chosen search index policy, not display text. A different application search policy may intentionally differ.
- **roundToman**: integer rial input as ASCII string, conventional 10:1 conversion, half-away-from-zero default. Reference helper supports floor, ceil and truncate. Negative and very large values use BigInt; no floating point loss.
- **parseJalaliCivil**: Persian/Arabic/ASCII digits accepted, YYYY/M/D, years 1300–1499, exact date validity and ISO Gregorian civil date as output. Invalid input returns the string invalid. Reference uses Intl and a bounded search at UTC; it does not parse timezone-bearing instants.

No policy is universal. Use only contracts matching your application. Calendar and currency changes outside these declared contracts require additional tests.

## Persian ordering

The optional sortPersian operation accepts an array and returns an ordered array (not a JSON string). The reference uses normalized search keys and Intl.Collator fa-IR with numeric ordering, preserving original display strings and stable order for equivalent keys. Three fixtures check alphabetic, numeric and stable ordering. ICU collation can vary by version; use an explicit application policy and do not rewrite stored display text.
