# Bare React Native fixture

Use Node 24 and `npm ci`. `npm run bundle` exercises Metro without Expo. The source entrypoint is resolved by Metro configuration; a tarball can be selected with `MOTION_PACKAGE_PATH=/absolute/unpacked/package` for packed-consumer qualification.

Official React Native 0.88.0 Xcode and Gradle projects are included, generated with community CLI 20.2.0. Install CocoaPods with the included Gemfile before iOS builds. `npm run android:release` and `npm run ios:release` perform release builds when SDKs/signing are available. Source bundling does not establish native release-build or physical performance qualification.

The generated Android template signs the internal release APK with its public debug fixture key. Configure real app signing separately for distribution.

The manual [native qualification workflow](../../.github/workflows/react-mobile-interactions-native.yml) installs the packed Release fixture in an Android API 36 emulator and an iPhone simulator. Its [Maestro flow](maestro/packed-motion.yml) exercises sheet confirmation, handle drag, background/foreground and Android Back, and retains JUnit results and virtual device identity. The [qualification record](../../docs/qualification.json) tracks actual outcomes and separately requires physical-device evidence for stable release.
