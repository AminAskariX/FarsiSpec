# Security model and release review

[Home](../README.md) · [فارسی](SECURITY.fa.md)

FarsiSpec is a local QA tool, not a multi-tenant web service or isolation sandbox. Use trusted local projects and synthetic test accounts.

| Surface | Enforced boundary |
| --- | --- |
| Catalog files | Data-only readers, input size and nesting limits; no PHP evaluation; no XML DTD; YAML aliases rejected; duplicate JSON keys rejected |
| Public catalog API | Acyclic plain data, bounded node/text count, no own getters, unsafe prototype keys or sparse arrays |
| XLIFF | Bounded originalData and normalized inline markers; unresolved references rejected |
| Policy | Canonical bounded JSON hash; indexed exact reviewed suppressions; errors not suppressed by this policy |
| Local Studio | Loopback, Host/Origin checks, per-session token, one active request, bounded worker, no arbitrary path endpoint |
| Browser suite | Operator-selected test origins and setup; Studio uses explicit loopback target and blocks ordinary cross-origin routes where supported; not a network sandbox |
| MCP | Local stdio tools, bounded content and worker timeout; no arbitrary shell, path or browser tool |
| Reports | Escaped HTML, workflow-command escaping, explicit paths; imported reports are not authenticated evidence |

The API cannot make malicious JavaScript Proxy objects safe in the caller's own process. Do not execute untrusted adapters. Browser pages, screenshots, translation values and exported reports can contain sensitive data. Test-only login setup avoids echoing entered values and avoids failure screenshots when setup fails; post-login screenshots can still contain data. Use disposable fixtures, not production credentials.

## Verification

Run npm ci, npm test, npm audit --omit=dev and all CI workflows. Automated tests cover malformed data, duplicate keys, invalid paths, wrong origins, invalid session tokens, bounded PNG inputs, policy cycles and XLIFF expansion. The registry audit is point-in-time, not a penetration test. An independent review and manual accessibility checks remain recommended before broad deployment.

Report suspected vulnerabilities privately through the repository owner; avoid public issue descriptions containing credentials or exploit details.
