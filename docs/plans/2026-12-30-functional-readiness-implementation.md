# moggridge implementation and acceptance plan

30 December 2026 · Execution record · [Functional readiness audit](https://github.com/splitintech/moggridge/blob/12984b7bf7e10b2363a06dad199b58163e3599e0/docs/audits/2026-12-30-functional-readiness.md) · [Planning baseline](https://github.com/splitintech/moggridge/commit/12984b7bf7e10b2363a06dad199b58163e3599e0).

**Starting point.** The web package and tests pass locally. Native-device and release claims depend on separate qualification.

**Accountable roles.** Web motion maintainer, native integration maintainer and accessibility tester own their respective evidence. The release owner controls the shared package namespace.

**Prepare before starting.** Use the built motion lab, a clean React web consumer, supported React Native hosts and one physical iOS and Android device. Record dependency and OS versions.

## Remaining audit items

| Audited workflow | Open work recorded in the audit | Steps |
| --- | --- | --- |
| Run the web interactions | Recheck the controlled reversal on supported browsers with keyboard and reduced-motion settings. | 1, 2, 4, 5 |
| Run native gestures | Retain physical iOS and Android gesture, accessibility and lifecycle receipts for the exact release candidate. | 3, 4, 5 |

The public version queries returned [@splitin/react-mobile-interactions@1.0.0-beta.2](https://registry.npmjs.org/@splitin%2Freact-mobile-interactions/1.0.0-beta.2) (HTTP 404). The release steps below use those results as the starting point.

## Implementation sequence

### 1. Isolate the reversible popover timing

Run the critical web case alone and in the original full-suite concurrency configuration. Instrument opening, controlled reversal, focus and exit completion. Distinguish a test waiting for the wrong lifecycle signal from a real stalled surface.

**Acceptance.** The previously timed-out scenario has a deterministic completion condition and repeatable measurements. Tests still detect an actual stalled exit.

### 2. Verify browser semantics

Exercise the popover, sheet, card/media continuity and route-back paths in supported browsers. Repeat with keyboard-only input, reduced motion, interruption mid-animation, focus restoration and overlapping surfaces. Preserve public import boundaries.

**Acceptance.** The expected element keeps or restores focus, its accessibility state follows the transition, and reversal or reduced motion terminates consistently.

### 3. Qualify native interactions on devices

Install the packed candidate and its documented optional native peers in clean iOS and Android consumers. Cover gesture ownership, cancellation, hardware/system back, background/foreground, reduced motion and screen reader navigation.

**Acceptance.** Device-specific records show correct route/overlay order, focus recovery and visible continuity after interruptions for the supported combinations.

### 4. Reconcile consumer and namespace compatibility

Run existing web/native consumer and packaging checks against the declared peer range. Coordinate version and tag ownership with the older React Mobile Interactions repository. Record how existing consumers upgrade or select their maintained line.

**Acceptance.** A fresh web consumer avoids native-only imports, native consumers load the required engines, and both resolve the intended artifact version.

### 5. Publish the qualified release matrix

Update the existing qualification record with candidate SHA, browser/device evidence, cold install results and unresolved combinations. If distributing through npm, verify the declared beta via registry and clean install.

**Acceptance.** The worked examples run on the released artifact and the compatibility table matches the devices and versions actually exercised.

## Execution outcomes

| Step | Outcome |
| --- | --- |
| 1. Controlled popover timing | The original case took 36.575 seconds alone and 38.366 seconds in the unrestricted 157-test suite. The replacement assertion failed against the original source because the dialog remained mounted and expanded during a reduced-motion close. The retained-presence hook now settles reduced and disabled motion directly. At `1b1b5a0` the case passed in 2.931 seconds alone and 10.105 seconds in the unrestricted suite. The browser test samples an animated exit, reverses the same node, and requires normal exit completion and focus restoration. |
| 2. Browser semantics | The built fixture covers nested sheet and popover Escape order, focus restoration, card studies, active-media identity and playback, and browser Back. The hosted Chromium installed-PWA test passed standalone launch, keyboard popover and focus, and pointer dismissal while video played. The media fix follows a slot's layout shift and retains the player and advancing playback on transfer and return. See the [browser matrix](../evidence/functional-readiness-2026-12-30.md#browser-matrix). |
| 3. Native devices | Clean Expo and bare native fixtures passed TypeScript and 20 source-contract checks. Metro resolved the packed package for Expo iOS and Android Hermes and the bare Android build. The exact-candidate Release fixtures passed on the Android 16 emulator and the iPhone 17 Pro iOS 26.2 simulator. Their receipts cover handle swipe, sheet confirmation, and Home/foreground on both platforms, plus Android hardware Back. Physical-device checks require an operator and the exact release build. [Native run and receipts](https://github.com/splitintech/moggridge/actions/runs/52849564821). |
| 4. Consumers and namespace | React 18.3.1 and 19.3.0 cold packed installs passed with npm's default peer resolution, including tarball integrity, ESM/CJS context identity, SSR, TypeScript and Vite. The existing `0.1.0` release was installed separately from npm and exposes its legacy root, while exact beta.2 registry lookup is still unavailable. The [upgrade path](../release.md#registry-and-upgrade-path) records both install paths and the owner decision for the shared namespace. |
| 5. Release matrix | [Qualification](../qualification.json) binds recorded gates to the measured source and tracks the desktop Chromium installed PWA separately from physical mobile PWA acceptance. The [package evidence](../evidence/functional-readiness-2026-12-30.md) records the exact virtual devices, browser versions and open SplitIn route pilots and registry publication. |

## Verification

- Rerun the suite that previously timed out. `npm test`.
- Exercise the browser studies. `npm run test:browser`.
- Check public consumer integration. `npm run check:consumers`.
- Validate the release package. `npm run check:release`.

## Recovery and handoff

Retain the last compatible package and peer matrix. Scope a rollback to the affected surface or platform when possible and rerun focus and back navigation before updating the release record.

## Source and test references

- [tests/web/critical.test.tsx](https://github.com/splitintech/moggridge/blob/12984b7bf7e10b2363a06dad199b58163e3599e0/tests/web/critical.test.tsx)
- [docs/native-completion.md](https://github.com/splitintech/moggridge/blob/12984b7bf7e10b2363a06dad199b58163e3599e0/docs/native-completion.md)
- [docs/compatibility.md](https://github.com/splitintech/moggridge/blob/12984b7bf7e10b2363a06dad199b58163e3599e0/docs/compatibility.md)
- [docs/qualification.json](https://github.com/splitintech/moggridge/blob/12984b7bf7e10b2363a06dad199b58163e3599e0/docs/qualification.json)
- [docs/release.md](https://github.com/splitintech/moggridge/blob/12984b7bf7e10b2363a06dad199b58163e3599e0/docs/release.md)
