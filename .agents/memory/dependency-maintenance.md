---
name: Dependency maintenance
description: Avoid stale dependency resolution and concurrent Next.js build artifacts.
---

Regenerating an npm lockfile alone may retain installed versions from
`node_modules`; use a clean dependency directory when a fresh resolution is
required.

**Why:** npm reused installed vulnerable versions within otherwise safe version
ranges when rebuilding a deleted lockfile.

**How to apply:** For security refreshes, audit the resolved tree rather than
assuming a regenerated lockfile selected the newest compatible versions.

Stop Next.js development before running a production build in the same checkout.

**Why:** Concurrent writers to `.next` can cause misleading missing-page build
errors even after successful compilation.

**How to apply:** Stop the workflow, build, then restart the workflow after the
build finishes.
