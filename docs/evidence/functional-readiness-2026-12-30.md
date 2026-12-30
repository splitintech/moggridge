# Moggridge candidate qualification

30 December 2026. Candidate `@splitin/react-mobile-interactions@1.0.0-beta.2` built from [43edcaa3](https://github.com/splitintech/moggridge/commit/43edcaa3d73b34a9c2327eb3414bafd82cd18db2), with source digest `7bc2059f63828ec6ba0bbabf872e4569104129dabb35a3294c223bead2016383`. Earlier popover measurements used [5740b7596b](https://github.com/splitintech/moggridge/commit/5740b7596b261d85601364dbb63656a9e7e323d0). The packed media layout fix is included in the current candidate.

## Timing and web package

| Check | Outcome |
| --- | --- |
| Original focused test at `ad64114` | Original popover case passed in 36.575 s. |
| Original `npm test` at its default concurrency | 157 passed in 45.64 s overall. The popover case took 38.366 s. The earlier audit recorded a timeout. |
| Replacement assertion against original retained presence | Failed. Immediately after reduced-motion close, the Actions dialog still had `data-state="open"` and trigger semantics remained expanded. |
| Final focused popover case at `1b1b5a0` | Passed in 2.931 s. The check reads the committed dialog role/name and trigger state directly. |
| Final `npm test` at default concurrency at `1b1b5a0` | 157 passed in 39.13 s overall. The popover case took 10.105 s and checked the final state immediately after rerender. |
| Tooling and package | Node 24.13.1; root and Expo TypeScript passed. `npm run build`, `npm run check:package`, `npm run check:migration` and the three release-tool tests passed. |
| Clean React consumers | React 18.3.1 and 19.3.0 with npm's default peer resolution. Installed version and integrity matched the packed manifest. Root/core/web imports, ESM/CJS shared context, SSR, TypeScript and Vite passed. The lockfiles omitted the optional native engines. |

The previous no-motion path delegated closing to a Motion completion callback. The candidate updates semantic presence without a frame and settles the visual value directly. The real spring still controls animated exit. The browser test pauses time, advances 48 ms into the exit, measures opacity between zero and one, and reopens the same dialog node. A full animated close must remove the dialog and restore focus. During another exit the test changes the OS motion preference while animation frames are paused and checks dialog removal before advancing the clock again.

## Browser matrix

| Playwright 1.64.1 project | Local built-lab result |
| --- | --- |
| Chromium 156.0.8078.4 | 8 passed including desktop and mobile screenshots. |
| Firefox 157.0 | 7 passed, 1 visual-artifact skip. The first run failed at launch with “Could not find profile folder” on macOS 27.2.1. The complete Firefox project passed with `CFFIXED_USER_HOME` set to an isolated temporary profile root. |
| WebKit 27.2 | 7 passed, 1 visual-artifact skip. |

The three projects cover popover reversal and policy changes, nested sheet and popover Escape order, route Back, media node/parent/source/playback retention, card slide endpoints and focus, and 100-cycle overlay/listener cleanup. Playwright uses `vite preview` to serve the production-built lab. Both hosted Node 22 and 24 browser jobs passed on the current source digest, with 22 passed and two visual-artifact skips per job. These are desktop engine tests. The Chromium mobile screenshot covers a viewport size. [Hosted Node 22 and 24 package matrix](https://github.com/splitintech/moggridge/actions/runs/52849526339).

[Playwright's macOS 27 startup issue and isolated profile procedure](https://github.com/microsoft/playwright/issues/42768).

### Installed desktop Chromium

The [Node 24 Linux job](https://github.com/splitintech/moggridge/actions/runs/52849526339/job/163603352904) at `43edcaa3` passed `xvfb-run --auto-servernum npm run check:consumers -- --installed-pwa`. The clean React 19.3.0 consumer installed the packed version and built its fixture with Vite. Chromium 156.0.8078.4 installed its manifest, launched an app window distinct from the ordinary browser window, and reported standalone display mode. Enter and Space each opened the popover. Escape removed it, reset its expanded state and returned focus for the next activation. Uninstall closed the app window and Chromium rejected a relaunch using the same manifest identity. [Chromium DevTools PWA protocol](https://chromedevtools.github.io/devtools-protocol/tot/PWA/).

The desktop gesture check drags the notice past 65 pixels while the silent lab video is already playing. Removing the notice moves the inline slot without resizing it. On the earlier runtime the video remained 29 pixels from the moved slot in a packed Chromium fixture. The candidate observes the active slot's layout, lands within two pixels of the shifted slot and keeps playback advancing. It also lands at the expanded slot and back at inline, preserving one player, its parent and source, and advancing playback during each transfer. The scope is desktop Chromium pointer input and the silent source fixture. Physical mobile Safari and Chrome installed playback and gestures remain open.

Earlier runs exposed a root TypeScript fixture path, Chromium's separate tab and page target IDs, and an incorrect expected error string at relaunch. The final job compiles the fixture inside the consumer, matches the launched app by its Chromium window, and checks the protocol rejection for that manifest.

## Native matrix

The fixtures use React 19.3.0, React Native 0.88.0, Reanimated 4.7.1, Worklets 0.13.0 and Gesture Handler 3.3.0. The Expo fixture additionally uses Expo 58.0.19, Expo Haptics and React Navigation. All 20 Jest contracts passed using the Reanimated test mock. Both Expo Hermes exports and the bare React Native Android Metro bundle resolved the package's `react-native` export from the unpacked candidate. The bare fixture exercises the native adapter without Expo. The release sheet now establishes its own Android modal gesture root, as required for a separate native window. [Gesture Handler installation documentation](https://docs.swmansion.com/react-native-gesture-handler/docs/fundamentals/installation/).

| Locally built artifact | SHA-256 |
| --- | --- |
| Source candidate tarball used for Expo and bare Metro | `f6c8ee999af6e1dfbe118cb7395aeae331fa9cfe4577fcb61f9b76d27af757ea` |
| Expo iOS `index-5c9d5d0e9b0419efa72c30863d4e4235.hbc` | `b9998252ed0e892686d4470c61ab4eb36579efe2dd0b3648aa1b44f1fbab33d3` |
| Expo Android `index-42ae3e54883ebbd739ba6766d7f586bb.hbc` | `dbb80843abb275d9dedf5bb3cc5b9d84990a014fb47c22859bbf85408b8ed684` |
| Bare Android Metro JavaScript | `4796c31e572789cb4efa1e0872df9cb1cbccfbf7bb391d0adfee764540c03261` |

The local Mac has Command Line Tools only. `xcrun simctl` is unavailable, and the Android SDK, `adb` and emulator are absent. The [first hosted dispatch](https://github.com/splitintech/moggridge/actions/runs/52844649556) at `5ebc29a` passed contracts and Metro. The Android setup action failed trying to install the removed SDK package `tools`, and the iOS Arm runner remained queued. The [corrected dispatch](https://github.com/splitintech/moggridge/actions/runs/52845673523) at `6417d486` used the runner's SDK manager and API `37.0` to build Android, and the standard Intel macOS 15 image with Xcode 26.3 for iOS. Its iPhone 17 Pro simulator ran iOS 26.2. Maestro reported its driver startup timeout at 22:26:18 UTC, then the XCTest server started three seconds later, at the job's 45-minute limit. The diagnostic artifact has no fixture JUnit result. [iOS diagnostic artifact](https://github.com/splitintech/moggridge/actions/runs/52845673523/artifacts/18282996232) · [GitHub's Intel runner image](https://github.com/actions/runner-images/blob/main/images/macos/macos-15-Readme.md).

| Hosted virtual device | Release fixture outcome |
| --- | --- |
| Android 16 (API 36), x86_64 emulator, build `BE2A.250530.026.D1/13818094` | Maestro 2.14.0 passed the exact-candidate packed flow in 17.938 seconds. The trace records sheet confirmation, downward swipe, Home/foreground and system Back. Release APK SHA-256 `49e9633ee61804897f852db05cc9b3e41d1f5e50f1b26910a3528668324d32e7`. [Hosted job](https://github.com/splitintech/moggridge/actions/runs/52849564821/job/163603491213) · [APK and fixture receipt](https://github.com/splitintech/moggridge/actions/runs/52849564821/artifacts/18282272928). |
| iPhone 17 Pro simulator, iOS 26.2, x86_64 host, Xcode 26.3 (17C529) | Maestro 2.14.0 recorded one successful case in 227.995 seconds against the installed Release fixture. The trace records sheet confirmation, downward swipe and Home/foreground, then confirms and closes the resumed sheet. [Hosted job](https://github.com/splitintech/moggridge/actions/runs/52849564821/job/163603491598) · [Simulator and JUnit receipt](https://github.com/splitintech/moggridge/actions/runs/52849564821/artifacts/18283937432). |

The [exact-candidate native dispatch](https://github.com/splitintech/moggridge/actions/runs/52849564821) for `43edcaa3` passed contracts, packed Metro and the two installed Release fixture smokes. The change after `6417d486` affects web media positioning. The native, core, fixture source and dependency inputs are identical, and the local bare Android Metro JavaScript hash is unchanged.

The [follow-up workflow run](https://github.com/splitintech/moggridge/actions/runs/52853654162) starts booting the selected simulator before Pods and Release compilation. The installed smoke allows six minutes for Maestro's iOS driver to start, compared with the two-minute default in v2.14.0. Its artifact collects the Release simulator app, boot and Maestro logs, device record and JUnit receipt. The workflow change preserves the qualified runtime source digest. [Maestro driver timeout documentation](https://docs.maestro.dev/maestro-cli/run-your-first-test-with-the-maestro-cli).

### Physical and distribution gates

- Use the exact candidate SHA and a signed host app build on a physical iPhone and a midrange physical Android device. Record each device, OS, refresh rate, release build, repetitions, deadline percentage and cycle count. Exercise nested scrolling and drag competition, interrupted and cancelled gestures, route and overlay order with system Back and native interactive pop, foreground recovery, and OS reduced motion. Verify focus and route/overlay order under VoiceOver and TalkBack, and record advancing video and audio on Android's texture surface. Collect at least five repetitions, 100 memory/listener cycles and the 99% frame-deadline acceptance required by the stable gate.
- Physical mobile installed-PWA coverage and authenticated SplitIn route/role pilots require their own receipts.
- The hosted engineering pages for [Moggridge](https://www.splitin.net/engineering/open-internal-tools/moggridge) and the [legacy package](https://www.splitin.net/engineering/open-internal-tools/react-mobile-interactions) returned HTTP 200, `x-render-mode: react-request-ssr`, and the headings “Your app, in perfect rhythm.” and “A swipe that feels right.” in the original HTML. The repository's GitHub Pages metadata returned 404. The product pages establish marketing availability.
- A fresh npm install verified the legacy `0.1.0` root entrypoint, including `useSwipeIntent`. Its `/native` subpath returned `ERR_PACKAGE_PATH_NOT_EXPORTED`. See the [namespace and publishing record](../release.md#registry-and-upgrade-path) for the beta.2 registry 404 and the package owner's remaining action.
