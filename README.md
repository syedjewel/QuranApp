# QuranApp

This repository contains a static web Quran app plus a Capacitor-based mobile wrapper for Android and iOS.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Build the web assets into `build/`:

```bash
npm run build:web
```

3. Sync Capacitor and copy the web app into native projects:

```bash
npm run cap:sync
```

## Open native projects

- Android:

```bash
npm run cap:open:android
```

- iOS (macOS only):

```bash
npm run cap:open:ios
```

## Build Android in GitHub Actions

A GitHub Actions workflow is included at `.github/workflows/android-build.yml`.
When you push to `main` or `mobile-wrapper`, the workflow will:

1. install npm dependencies
2. build the web assets
3. sync Capacitor Android
4. run `./gradlew assembleDebug`
5. upload `android/app/build/outputs/apk/debug/app-debug.apk` as an artifact

You can download the generated APK from the workflow run.

You can also run the Android workflow manually from the GitHub Actions tab using the "Run workflow" button.

## Build iOS in GitHub Actions

A GitHub Actions workflow is included at `.github/workflows/ios-build.yml`.
When you push to `main` or `mobile-wrapper`, the workflow will:

1. install npm dependencies
2. build the web assets
3. sync Capacitor iOS
4. run Xcode build for the simulator
5. upload `ios-build/Build/Products/Debug-iphonesimulator/App.app` as an artifact

You can download the generated `.app` bundle from the workflow run.

You can also run the iOS workflow manually from the GitHub Actions tab using the "Run workflow" button.

## Run the APK online with Appetize.io

1. Go to `https://appetize.io`
2. Upload the generated `app-debug.apk`
3. Run the app in your browser

If you need iOS build support, use a macOS cloud builder such as Codemagic or Bitrise.

## Notes

- The web assets are copied from the repository into `build/` by `scripts/copy-web.js`.
- Capacitor native folders are `android/` and `ios/`.
- iOS support requires Xcode and CocoaPods.
- Android support requires Android Studio / Android SDK.

## Useful files

- `index.html` – app entrypoint
- `Data/` – static Quran data used by the app
- `capacitor.config.json` – Capacitor configuration for the mobile wrapper
- `package.json` – npm scripts for building and opening Android/iOS
