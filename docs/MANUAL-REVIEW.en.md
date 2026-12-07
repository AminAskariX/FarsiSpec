# Manual release review

[Home](../README.md) · [فارسی](MANUAL-REVIEW.fa.md)

Record evidence for the exact release commit, browser and OS. Automated gates do not establish accessibility compliance or language quality.

| Check | How to review | Acceptance |
| --- | --- | --- |
| Keyboard | Start with Tab, use skip link, navigate all controls, Shift+Tab, Enter/Space | Logical focus, visible focus, no trap, meaningful status |
| Screen reader | NVDA with Firefox/Chrome on Windows; VoiceOver with Safari on macOS, where available | Language changes, labels, headings, errors and live status announced intelligibly |
| Reflow | 320 CSS px, 200% zoom, 400% where applicable | No hidden essential content or controls; tables/code may scroll locally |
| Light/dark | Inspect both languages, empty/error/report states | Legible text and visible focus; status not conveyed by color alone |
| Mixed direction | Persian prose with emails, paths, codes, URLs, numbers | Logical reading order and unchanged machine identifiers |
| Visual evidence | Review baseline/current/diff for authorized test app | No unexpected clipping, mirror errors or misleading images |
| Language | Ask a Persian reviewer to inspect real domain content | Accurate meaning, natural phrasing, appropriate terminology |
| Security | Independent reviewer examines trust boundaries and resource limits | Findings documented and critical/high issues resolved |
| Distribution | Install verified tarball in a fresh project, exercise CLI/MCP/Studio | All required operations work on supported environment |

Use a dated record with commit, reviewer, environment, case, pass/fail/not-tested, observations and reproduction steps. Never mark an unperformed manual check as passed. Automated keyboard and axe checks are supplementary. Review deployment and credentials separately.
