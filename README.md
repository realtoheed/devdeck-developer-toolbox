# DevDeck

A fast, private, local-first toolbox for everyday developer tasks.

DevDeck puts frequently used utilities in one focused workspace, so developers do not need to send tokens, payloads, source text, or snippets to unrelated online tools.

## Features

- JSON validation, formatting, minification, and recursive key sorting
- JWT header and payload inspection with expiration status
- Base64 and URL encoding and decoding
- Live regular expression testing with match highlighting
- Unix timestamp and local date conversion
- Bulk UUID v4 generation
- SHA-1, SHA-256, SHA-384, and SHA-512 hashing
- Text case conversion, cleanup, statistics, and duplicate removal
- Line-by-line text comparison
- Local snippet manager with search, tags, editing, and filtering
- Command palette and keyboard shortcuts
- Dark and light themes
- Local activity history
- Portable JSON import and export
- Responsive layout and installable offline PWA

## Privacy

All transformations happen in the browser. DevDeck has no backend, analytics, tracking, account system, or data uploads. Saved snippets and history use browser `localStorage`.

JWTs are decoded for inspection only. DevDeck does not verify token signatures.

## Run locally

The project has no build step or dependencies.

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`.

Opening `index.html` directly also works, but offline installation requires an HTTP server.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl/Cmd + K` | Open command palette |
| `Ctrl/Cmd + Enter` | Run the current tool |
| `Ctrl/Cmd + Shift + C` | Copy the current output |
| `Ctrl/Cmd + Shift + X` | Clear the current editor |

## Project structure

```text
.
├── index.html       # Application markup
├── style.css        # Design system and responsive UI
├── script.js        # Tools, navigation, and persistence
├── manifest.json    # PWA metadata
├── sw.js            # Offline cache
├── icon.svg         # App icon
└── LICENSE
```

## Contributing

Issues and pull requests are welcome. Good contributions include:

- New developer utilities that can run entirely client-side
- Accessibility and keyboard navigation improvements
- Additional text and data transformations
- Tests for existing utilities
- Translations

Keep new tools private by default and avoid adding server dependencies unless there is a strong reason.

## License

MIT
