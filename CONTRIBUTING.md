# Contributing / مشارکت در فارسی‌اسپک

FarsiSpec welcomes technical localization fixtures, bug reports and narrowly scoped improvements. Persian knowledge is helpful but not required; include the intended contract and a reproducible example.

## Development

- Use Node.js 20 or newer. Run npm ci and npm test.
- Add a positive and negative regression fixture for each new rule or parser change.
- Preserve machine identifiers, placeholders and source-language context; do not treat technical coverage as a translation accuracy score.
- Document user-facing behavior in both English and Persian. Avoid unsupported claims about framework or accessibility compliance.
- For browser changes, run the relevant Chromium/Firefox/WebKit integration and review screenshots against the same environment.
- Do not commit credentials, private catalogs, production cookies, or screenshots with personal information.

A pull request should describe the issue, expected behavior, reproduction, tests run and remaining limitations. See [roadmap](docs/ROADMAP.md) and [manual review](docs/MANUAL-REVIEW.en.md).

## فارسی

برای مشارکت، ابتدا npm ci و npm test را اجرا کنید. هر اصلاح قانون یا خواننده فایل باید نمونه سالم و نمونه معیوب داشته باشد. تغییر رفتار کاربر در هر دو زبان مستند شود. از داده ساختگی استفاده کنید و فایل خصوصی، اعتبارنامه و تصویر حساس را ثبت نکنید. Pull Request باید شرح مشکل، رفتار مورد انتظار، روش بازتولید، نتیجه آزمون و محدودیت باقی‌مانده را داشته باشد. [بازبینی دستی](docs/MANUAL-REVIEW.fa.md) و [نقشه راه](docs/ROADMAP.md) را ببینید.
