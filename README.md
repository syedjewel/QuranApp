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
