# نصب و API توسعه‌دهنده

[خانه](../README.md) · [English](INSTALL.en.md)

نیازمند Node.js نسخه ۲۰ به بالا. نسخه فعلی پیش‌انتشار 1.0.0-rc.4 است و در رجیستری npm منتشر نشده. Artifact با نام checked-release-package را از [Workflow آمادگی انتشار](https://github.com/AminAskariX/FarsiSpec/actions/workflows/release-check.yml) موفق روی کامیت دقیق دریافت کنید. دریافت Artifact ممکن است نیازمند ورود به گیت‌هاب باشد و تاریخ انقضا دارد.

فایل را از حالت فشرده خارج کنید. نسخه و کامیت را در manifest و هش را در SHA256SUMS بررسی کنید.

Linux / macOS:
```bash
shasum -a 256 -c SHA256SUMS
```

Windows PowerShell:
```powershell
Get-FileHash .\farsispec-1.0.0-rc.4.tgz -Algorithm SHA256
Get-Content .\SHA256SUMS
```

هش‌ها باید یکسان باشند. سپس در پروژه Node خود:

```bash
npm install -D ./farsispec-1.0.0-rc.4.tgz
npx farsispec --help
npx farsispec studio
```

مسیر باید به فایل واقعی دریافت‌شده اشاره کند. CLI و کتابخانه ESM در یک بسته هستند. نصب وابستگی‌ها همچنان ممکن است به اینترنت نیاز داشته باشد؛ مگر در کش موجود باشند.

## استفاده در TypeScript

```ts
import { auditCatalog, explainIssues, toHtml } from 'farsispec';
import type { Options, Report } from 'farsispec';

const policy: Options = { messageFormat: 'auto' };
const result: Report = auditCatalog(
  { greeting: 'Hello {name}' },
  { greeting: 'سلام {name}' },
  policy
);
result.issues = explainIssues(result.issues);
console.log(result.errors, result.warnings);
const html = toHtml(result, { language: 'fa' });
```

بسته ESM است؛ از NodeNext و پروژه ESM یا فایل mts استفاده کنید. سازگاری CommonJS تضمین نشده است. اجرای مرورگر نیازمند نصب جداگانه Playwright است. Studio و MCP محلی به سرویس بیرونی نیاز ندارند.

ماتریس آمادگی انتشار نصب همان Artifact، اجرای نمونه TypeScript و CLI را روی Linux، Windows و macOS می‌سنجد؛ سازگاری کامل رابط و مرورگر در هر سیستم‌عامل به آزمون جداگانه نیاز دارد. [راهنمای انتشار](RELEASE.fa.md).
