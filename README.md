# abcd App Maker

Mobile-first, low-code app builder for Android. Build apps, export a `.abcd` file, share it anywhere — no servers, no deploy.

> `.abcd` is to abcd what `.docx` is to Word.

## What is abcd?

- **abcd** — the builder + runtime app (Play Store)
- **efgh.abcd** — a project file anyone with abcd can open

A `.abcd` file is a renamed `.zip` bundle:

```
manifest.json
index.html
app.js          (optional)
assets/
```

## Phase 1 — Runtime (current)

- [x] Open `.abcd` files from storage / file picker
- [x] Read `manifest.json` and show app name / icon
- [x] Load `index.html` in a sandboxed iframe WebView
- [x] Graceful errors for invalid bundles
- [ ] Builder UI (Phase 2)

## Quick start

```bash
npm install
npm run sample:abcd    # creates samples/efgh-todo.abcd
npm run dev            # browser shell (file picker works for testing)
npm run build:mobile   # build web + sync to Android
npm run mobile:open    # open Android Studio
```

### Test on Android

1. Copy `samples/efgh-todo.abcd` to your device
2. Run the app from Android Studio or `npm run mobile:run`
3. Tap **Choose .abcd file** and select the sample bundle
4. Or tap the `.abcd` file in Files — abcd opens it via intent

## Tech stack

| Layer | Technology |
|---|---|
| App shell | Capacitor 7 (Android) |
| Shell UI | React + Vite |
| Runtime | Sandboxed WebView / iframe |
| File handling | `@capacitor/filesystem` + `@capawesome/capacitor-file-picker` |
| Project format | `.abcd` = zip |

## License

MIT
