# Installation and developer API

[Home](../README.md) · [فارسی](INSTALL.fa.md)

Requires Node.js 20+. The current candidate is 1.0.0-rc.4, not a public npm release. Download checked-release-package from a successful [Release readiness workflow](https://github.com/AminAskariX/FarsiSpec/actions/workflows/release-check.yml) on the exact candidate commit. GitHub may require sign-in for artifacts and artifacts expire.

Unzip the artifact. Verify the SHA-256 from SHA256SUMS and ensure the manifest version and git commit match the candidate you reviewed.

Linux / macOS:
```bash
shasum -a 256 -c SHA256SUMS
```

Windows PowerShell:
```powershell
Get-FileHash .\farsispec-1.0.0-rc.4.tgz -Algorithm SHA256
Get-Content .\SHA256SUMS
```

Compare the hexadecimal hashes; do not install if they differ. In your Node project:

```bash
npm install -D ./farsispec-1.0.0-rc.4.tgz
npx farsispec --help
npx farsispec studio
```

The path must point to the downloaded tarball. The CLI and ESM library are in the same package. No npm registry ownership is implied, and the installation still requires network access to resolve dependencies unless they are already cached.

## TypeScript / ESM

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
const html = toHtml(result, { language: 'en' });
```

The package is ESM; use NodeNext resolution with an ESM project or .mts files. CommonJS require is not promised. The browser runner needs a separately installed Playwright. The local Studio and MCP interfaces do not require a web server or remote service.

The Release readiness matrix verifies exact-artifact package installation, an actual TypeScript consumer and CLI execution on Linux, Windows and macOS. Full browser and GUI interoperability on every OS still requires application-specific tests. See [release guide](RELEASE.en.md).
