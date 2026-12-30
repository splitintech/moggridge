# Release and rollback

The working version is `1.0.0-beta.2`. It is an implementation candidate, not a statement that npm has this version. The observed public baseline was `0.1.0`. Publication occurs only after `check:release` passes.

## Qualification

1. Install using Node22/24 and `npm ci --legacy-peer-deps` (root development dependencies intentionally include React18 web and RN0.88 type fixtures; isolated native consumers use React19.3).
2. Run `npm run typecheck`, `npm test`, `npm run build`, `npm run check:package`, `npm run check:consumers`, `npm run build:lab`, and `npm run test:browser` with Chromium, Firefox and WebKit installed.
3. Install each native fixture from its lockfile. Run native tests, fixture typechecks, packed-package Expo exports and bare Metro bundles. Native compilation and physical tests remain additional gates.
4. Record honest gate status and evidence in `qualification.json`. A pending/failed required gate makes `check:release` fail. A beta requires automated core/compatibility/package/web/native evidence. Stable additionally requires completed SplitIn rollout, installed-PWA checks, and physical iOS/Android qualification bound to the release commit.
5. Stable evidence must be an external `motion-release-qualification` artifact whose `qualification.json` names the exact build SHA. Supply its GitHub Actions run ID through the workflow input or `MOTION_QUALIFICATION_RUN_ID` repository variable. Local checks accept `MOTION_QUALIFICATION_FILE`; keeping SHA-bound evidence external avoids a self-referential commit hash. Use the existing signed-tag/OIDC workflow. A version containing a prerelease suffix goes to npm `beta`; GitHub tags for prereleases create prereleases. Do not reuse a published version.
6. Verify `npm view @splitin/react-mobile-interactions version dist-tags dist.integrity`, provenance, release visibility, and fresh consumer installation. Install the exact published version into SplitIn and regenerate its lockfile.

The Node 24 Linux package job installs the packed React 19 consumer as a standalone Chromium PWA. It verifies the app window, keyboard popover and focus, pointer dismissal, advancing playback as the slot moves and transfers, and uninstall. The test uses a disposable Chromium profile under Xvfb. Mobile installed-PWA acceptance remains a separate stable-release gate in the qualification record.

## Local SplitIn integration

Before a qualified beta is published, SplitIn uses the exact versioned `vendor/splitin-react-mobile-interactions-1.0.0-beta.2.tgz` artifact. This is a packed dependency, not a second editable package source. Rebuild/repack from the canonical `splitintech/moggridge` checkout to refresh it. Replace the `file:` dependency with the exact registry version only after verifying the release.

All motion flags default off. They are Vite environment flags and require a deployment to change; they are not remotely mutable runtime switches. Family flags require the master flag. Test both paths on actual consuming routes before rollout.

## Registry and upgrade path

On 30 December 2026, the [npm package record](https://registry.npmjs.org/@splitin%2freact-mobile-interactions) listed `0.1.0` under `latest`. It was the only published version and its metadata points to the original package in `open-internal-tools`. The [legacy repository](https://github.com/splitintech/react-mobile-interactions) declares the same name and version with a root-only export. Both standalone repositories had no GitHub releases. Requests for the [exact beta version](https://registry.npmjs.org/@splitin%2freact-mobile-interactions/1.0.0-beta.2) returned HTTP 404.

| Consumer | Install | API |
| --- | --- | --- |
| Existing app using the legacy root API | Pin `@splitin/react-mobile-interactions@0.1.0` and matching React/React DOM versions. | Root ESM/CJS exports, including the original swipe and edge back handlers. |
| Web or native app evaluating the new adapters | Build the qualified candidate, run `npm pack`, and install the exact tarball in the consumer. | Existing root imports, with explicit `/web`, `/native`, `/core` and integration subpaths on the same package. |
| App adopting a published Moggridge beta | After the owner publishes and verifies provenance and integrity, replace the tarball dependency with the exact npm version and regenerate the consumer lockfile. | Same candidate API under the shared package name. |

The package owner must configure the [Moggridge trusted publisher](publishing.md), confirm that no other repository publishes the same version, and approve the signed tag and npm `beta` dist-tag. Existing `latest` consumers are on the legacy line until the owner deliberately changes its tag. Registry publication, trusted publisher access and a registry-based beta installation remain pending. See the [qualification evidence](evidence/functional-readiness-2026-12-30.md).

## Rollback

Disable the master flag and redeploy to restore legacy component paths. If package-level rollback is needed, revert the package version/lockfile together with the integration commit; version0.1 lacks the new subpath imports and cannot be substituted alone. Retain prior deployment artifacts. Preserve media URLs, application state, analytics and business decisions independently of animation.
