# Release checklist

[Home](../README.md) · [فارسی](RELEASE.fa.md)

Before declaring a stable release:

- Verify all CI workflows for the exact release commit, including Node 20/22/24, three browser engines, MCP stdio, Studio and docs.
- Review dependency audit findings, validate lockfile and reproducible npm installation.
- Build the tarball and install it into an empty temporary project. Test the packaged CLI, Studio assets and MCP entry point.
- Verify benchmark correctness and test authorized real framework applications; synthetic fixtures alone are insufficient.
- Review documented limitations: semantic quality, selected format dialects, browser readiness and accessibility.
- Confirm version, changelog, license, package file list and package name ownership.
- Publish a reviewed tag, GitHub Release and registry package only after authorization and with proper registry credentials. GitHub Marketplace publication is separate.

The release verification workflow does not publish to any registry, modify repository settings or create tags.
