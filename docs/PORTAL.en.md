# Documentation portal and package validation

[Home](../README.md) · [فارسی](PORTAL.fa.md)

The documentation portal is a static, bilingual website built directly from the repository guides. It uses no external fonts, analytics or remote audit service. Markdown is rendered at build time from reviewed repository content, not uploaded user documents.

```bash
npm install
npm run docs:build
```

Open dist/docs/index.html (English) or dist/docs/fa.html (Persian), or serve the entire dist/docs directory with a local static web server. The overview includes full-text guide search, theme switching and an interactive defective/corrected example. The example uses real audit results generated during the build; it does not accept or transmit your files. For your own data, run the local [Studio](STUDIO.en.md).

The Documentation and package checks workflow builds the website, validates navigation and the sample reports in Chromium, executes the benchmark, and uploads a static site archive and npm tarball as CI artifacts. This does not deploy GitHub Pages or publish to npm. Deployment requires repository Pages configuration or another static host.

## Benchmark

```bash
npm run benchmark
npm run benchmark -- 1000 10000 50000
```

The synthetic benchmark checks expected error counts, then measures JSON parsing, catalog audit and location extraction together. Each size runs in an isolated child process. It reports elapsed time, heap delta, final RSS and process peak RSS; the measurements vary by machine, Node version and garbage collection. Peak RSS includes process startup and synthetic data generation; it is not a browser or production workload benchmark.

## Release verification

See [release checklist](RELEASE.en.md). No registry credentials are required to build or test the package.

A manual Publish documentation workflow is included. A repository administrator must first select GitHub Actions under Settings → Pages → Build and deployment, then run that workflow. It is not automatically deployed by a push. No Pages URL is claimed before deployment succeeds.

## Search indexing and deployment metadata

Offline builds intentionally emit noindex/nofollow and a disallow robots file. Set FS_DOCS_BASE_URL to the real HTTPS deployment URL when building a public site. The builder emits localized descriptions, canonical URLs, en/fa/x-default alternates, Open Graph and Twitter title/description, JSON-LD, sitemap.xml and robots.txt. GitHub Pages workflow supplies its configured base URL. A build verifier checks local links, metadata and sitemap counts. This prepares indexing, not a guarantee of search ranking. No public URL is claimed before deployment.
