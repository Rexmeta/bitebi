# Dependency security maintenance

Use Node.js 20.9 or newer. Commit `package-lock.json` with dependency updates and
use `npm ci` to reproduce the resolved tree.

The project omits registry tarball URLs from the lockfile using
`omit-lockfile-registry-resolved=true`. Versions and integrity hashes remain
locked, while each environment resolves downloads through its own configured
registry (Replit's firewall locally, public npm in GitHub Actions and Vercel).
Do not commit Replit-internal tarball URLs.

## Compatibility overrides

The overrides in `package.json` preserve Next.js 15 and the existing `next-pwa`
configuration without retaining vulnerable build tools:

- `postcss`: Next.js pins an older release; use the patched 8.x line.
- `sharp`: use the patched image library and bundled native dependencies.
- `next-pwa` → `workbox-webpack-plugin` and `workbox-window`: Workbox 7 replaces
  the old Workbox 6 / Rollup 2 / `rollup-plugin-terser` dependency chain.
  Both sides use the same Workbox release line. Registration, scope, and runtime
  cache rules remain in `next.config.js`.
- `next-pwa` → `babel-loader`: version 9 uses the current AJV 8 schema tooling,
  avoiding conflicting AJV 6 and 8 peers under legacy peer resolution.
- `workbox-build` → `glob`: the 11.x line has an unpatched cancellation advisory;
  14.0.3 fixes it. Production builds exercise Workbox's globbing API.
- `@rollup/plugin-node-resolve` → `deepmerge`: 4.3.1 is the latest release but
  affected by GHSA-gcqx-w48m-w2h4. Pin the unaffected 4.1.1 release until an
  upstream fix is available. This is intentionally scoped to Rollup's
  build-time option merging, not a global downgrade.

AJV 8 and Webpack 5 are explicit development dependencies to satisfy the build
tools' peer requirements under this project's `legacy-peer-deps` installation
mode.

The Alchemy SDK is not needed: blockchain routes use Alchemy JSON-RPC through
`fetch`. Do not reintroduce its vulnerable ethers/elliptic dependency chain just
to call those endpoints.

## Verification

1. `npm audit` (include build dependencies; do not use `--omit=dev`).
2. `npm ls --all` to detect invalid dependency/peer combinations.
3. Stop the development workflow before `npm run build`: both use `.next` and
   must not write to it simultaneously.
4. Confirm the build generates `public/sw.js` and its referenced
   `public/workbox-*.js` runtime. Keep these existing tracked PWA assets in sync.
5. Restart the development workflow and check `/money-tracker` in preview.

Remove or narrow overrides when the parent packages adopt safe versions.
Always rerun the production build when changing Workbox or its transitive
dependencies; an audit alone cannot verify API compatibility.
