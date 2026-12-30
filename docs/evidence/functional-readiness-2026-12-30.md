# Moggridge candidate qualification

30 December 2026. Candidate `@splitin/react-mobile-interactions@1.0.0-beta.2` built from [5740b7596b](https://github.com/splitintech/moggridge/commit/5740b7596b261d85601364dbb63656a9e7e323d0), with source digest `a2b3846e417960f5248b90d242994b55771bb031790fada28893be89a6e715a7`. The later Android workflow correction leaves this package source digest intact.

## Timing and web package

| Check | Outcome |
| --- | --- |
| Original focused test at `ad64114` | Original popover case passed in 36.575 s. |
| Original `npm test` at its default concurrency | 157 passed in 45.64 s overall. The popover case took 38.366 s. The earlier audit recorded a timeout. |
| Replacement assertion against original retained presence | Failed. Immediately after reduced-motion close, the Actions dialog still had `data-state="open"` and trigger semantics remained expanded. |
| Replacement case against the candidate | Passed in 3.641 s when run alone. The check reads the committed dialog and trigger state directly. |
| Candidate `npm test` at default concurrency | 157 passed in 48.71 s overall. The replacement popover case took 12.080 s and performed its final assertion immediately after rerender. |
| Tooling and package | Node 24.13.1; root and Expo TypeScript passed. `npm run build`, `npm run check:package`, `npm run check:migration` and the three release-tool tests passed. |
| Clean React consumers | React 18.3.1 and 19.3.0 with npm's default peer resolution. Installed version and integrity matched the packed manifest. Root/core/web imports, ESM/CJS shared context, SSR, TypeScript and Vite passed. The lockfiles omitted the optional native engines. |

The previous no-motion path delegated closing to a Motion completion callback. The candidate updates semantic presence without a frame and settles the visual value directly. The real spring still controls animated exit. The browser test pauses time, advances 48 ms into the exit, measures opacity between zero and one, and reopens the same dialog node. A full animated close must remove the dialog and restore focus. During another exit the test changes the OS motion preference while animation frames are paused and checks dialog removal before advancing the clock again.

## Browser matrix

| Playwright 1.64.1 project | Local built-lab result |
| --- | --- |
| Chromium 156.0.8078.4 | 8 passed including desktop and mobile screenshots. |
| Firefox 157.0 | 7 passed, 1 visual-artifact skip. The first run failed at launch with “Could not find profile folder” on macOS 27.2.1. The complete Firefox project passed with `CFFIXED_USER_HOME` set to an isolated temporary profile root. |
| WebKit 27.2 | 7 passed, 1 visual-artifact skip. |

The three projects cover popover reversal and policy changes, nested sheet and popover Escape order, route Back, media node/parent/source/playback retention, card slide endpoints and focus, and 100-cycle overlay/listener cleanup. Playwright uses `vite preview` to serve the production-built lab. These are desktop engine tests. The Chromium mobile screenshot covers a viewport size.

[Playwright's macOS 27 startup issue and isolated profile procedure](https://github.com/microsoft/playwright/issues/42768).

## Native matrix

The fixtures use React 19.3.0, React Native 0.88.0, Reanimated 4.7.1, Worklets 0.13.0 and Gesture Handler 3.3.0. The Expo fixture additionally uses Expo 58.0.19, Expo Haptics and React Navigation. All 20 Jest contracts passed using the Reanimated test mock. Both Expo Hermes exports and the bare React Native Android Metro bundle resolved the package's `react-native` export from the unpacked candidate. The bare fixture exercises the native adapter without Expo. The release sheet now establishes its own Android modal gesture root, as required for a separate native window. [Gesture Handler installation documentation](https://docs.swmansion.com/react-native-gesture-handler/docs/fundamentals/installation/).

| Locally built artifact | SHA-256 |
| --- | --- |
| Source candidate tarball used for Expo and bare Metro | `4a7d6768e72634962f3ee05b8a9031262fd28a19b764c0bcc963b03e8f8acb9b` |
| Expo iOS `index-e58531cf5b86dd4bbb8f23756147d8c4.hbc` | `1b91aa7de12d7afe67af0f4feeeb37b7b2b97d67313746c8d3564cecc50ab972` |
| Expo Android `index-345c6d1d34fcea595e25e94fb4a7ad75.hbc` | `f91d877700caece5cae794be6aa32e236f614e117066529286e091e4e0350d1b` |
| Bare Android Metro JavaScript | `4796c31e572789cb4efa1e0872df9cb1cbccfbf7bb391d0adfee764540c03261` |

The local Mac has Command Line Tools only. `xcrun simctl` is unavailable, and the Android SDK, `adb` and emulator are absent. The hosted [native qualification workflow](https://github.com/splitintech/moggridge/actions/runs/52844649556) dispatch at `5ebc29a` passed contracts and Metro. The old Android setup action failed when it tried installing the removed SDK package `tools` after replacing the runner SDK manager. The iOS job remained queued on the Arm runner. The follow-up workflow uses the existing runner SDK manager and Android SDK Platform `37.0`, and requests the standard Intel macOS 15 image with Xcode 26.3. Release simulator and emulator acceptance requires a completed Maestro receipt from the corrected workflow. [GitHub's Intel runner image](https://github.com/actions/runner-images/blob/main/images/macos/macos-15-Readme.md).

### Physical and distribution gates

- Use the exact candidate SHA and a signed host app build on a physical iPhone and a midrange physical Android device. Record each device, OS, refresh rate, release build, repetitions, deadline percentage and cycle count. Exercise nested scrolling and drag competition, interrupted and cancelled gestures, route and overlay order with system Back and native interactive pop, foreground recovery, and OS reduced motion. Verify focus and route/overlay order under VoiceOver and TalkBack, and record advancing video and audio on Android's texture surface. Collect at least five repetitions, 100 memory/listener cycles and the 99% frame-deadline acceptance required by the stable gate.
- Installed-PWA coverage and authenticated SplitIn route/role pilots require their own receipts. Browser and Expo bundle checks establish the recorded rows above.
- The hosted engineering pages for [Moggridge](https://www.splitin.net/engineering/open-internal-tools/moggridge) and the [legacy package](https://www.splitin.net/engineering/open-internal-tools/react-mobile-interactions) returned HTTP 200, `x-render-mode: react-request-ssr`, and the headings “Your app, in perfect rhythm.” and “A swipe that feels right.” in the original HTML. The repository's GitHub Pages metadata returned 404. The product pages establish marketing availability.
- A fresh npm install verified the legacy `0.1.0` root entrypoint, including `useSwipeIntent`. Its `/native` subpath returned `ERR_PACKAGE_PATH_NOT_EXPORTED`. See the [namespace and publishing record](../release.md#registry-and-upgrade-path) for the beta.2 registry 404 and the package owner's remaining action.
