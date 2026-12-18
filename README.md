# SvgTools

**Cross-platform Electron desktop workbench for Image-to-SVG visual comparison, live SVG code editing, and structured dataset curation.**

[![CI](https://github.com/RincolF/SvgTools/actions/workflows/ci.yml/badge.svg)](https://github.com/RincolF/SvgTools/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Electron](https://img.shields.io/badge/Electron-33-47848F.svg)](https://www.electronjs.org/)

English | [简体中文](README.zh-CN.md)

---

## Why SvgTools?

When designing vector graphics or iterating on **Image-to-SVG generation** (for example, evaluating or repairing SVG output from multimodal LLMs), the tight feedback loop usually involves juggling a browser preview, a code editor, a screenshot tool, and dozens of numbered folders.

**SvgTools** combines those steps into one lightweight desktop workbench:

- **Visual Diff & Batch Curation (`renderer.html`)**: Import a batch of images into an in-app library, drag-and-drop reference vs. rendered SVG images side by side, paste SVG source code (with automatic Markdown fence cleanup), and export cleanly numbered sample folders (`reference image`, `rendered SVG image`, and `svg.txt`) with one click.
- **Built-in Live SVG Editor (`editor.html`)**: Split-pane code editor with synchronized line numbers, 150ms debounced live preview, pan/zoom & anchor overlay, XML formatting, `Ctrl+/` comment toggling, `Ctrl+F` highlighted search, visual SVG helpers, and one-click PNG screenshot copy to clipboard.
- **Iterative AI-Assisted Workflow**: Pin the workbench on top (`Always on Top`), copy structured repair prompts with one click, and launch web AI assistants alongside the latest exported sample folder.

---

## Key Features

### Main Workbench (Comparison & Structured Export)

| Capability | Description |
| --- | --- |
| **OS-Native Output Directory** | Automatically defaults to the OS Desktop path via Electron main process (`Windows`, `macOS`, `Linux`) with one-click directory picker and auto-incrementing folder numbers. |
| **Image Library & Drag-and-Drop** | Batch-import images, reorder thumbnails, paste directly from clipboard (`Ctrl/Cmd+V`), and drag into the **Reference** or **SVG Render** slots. |
| **One-Click Structured Save** | Writes each pair (`原图.<ext>`, `svg渲染图.<ext>`, `svg.txt`) into an isolated numbered directory with path-traversal protection. |
| **Always-on-Top & Themes** | Toggle window pinning (`📌`) and light/dark themes to keep the tool alongside browsers or editors. |

### Split-Pane SVG Code Editor

| Capability | Description |
| --- | --- |
| **Live Preview (150ms Debounce)** | Instant SVG rendering with zoom, pan, anchor visualization, and draggable split-pane divider. |
| **Code Ergonomics** | Synchronized line numbers, one-click XML indentation formatter, `<svg>` starter template, `Ctrl+/` line comment toggle, and `Ctrl+F` multi-match highlight & jump navigation. |
| **Clipboard PNG Export** | Rasterize the rendered SVG preview directly to PNG and copy it to the system clipboard. |
| **XSS-Safe SVG Sanitization** | Strips `<script>` blocks, inline `on*=` event handlers, and `javascript:`/`vbscript:` links before rendering or rasterizing untrusted SVG input. |

---

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) `>= 18` (Node `20+` recommended)
- `npm`

### Install & Run

```bash
git clone https://github.com/RincolF/SvgTools.git
cd SvgTools
npm install
npm start
```

### Lint & Test

SvgTools uses Node's built-in test runner (`node:test`) with zero external test dependencies:

```bash
npm run lint
npm test
```

### Build Desktop Packages

```bash
# Windows (unpacked directory)
npm run build

# Windows (installer)
npm run dist

# macOS (unpacked app bundle)
npm run build:mac

# Linux (AppImage)
npm run build:linux
```

Packaged artifacts are written to `dist/`. See [打包说明.md](打包说明.md) for mirror tips in restricted network environments.

---

## Architecture

```text
SvgTools/
├── main.js                   # Electron main process, window lifecycle, hardened IPC handlers
├── preload.js                # contextBridge API exposed to renderer & editor windows
├── src/
│   └── core.js               # Pure cross-platform helpers (URL/path guards, MIME, base64, SVG sanitizer)
├── renderer.html             # Main workbench UI (image library, side-by-side comparison, batch export)
├── editor.html               # Split-pane SVG code editor & live preview window
├── icon/                     # Vector toolbar icons for the SVG editor
├── test/
│   └── core.test.js          # Zero-dependency unit tests (node:test)
└── .github/workflows/ci.yml  # Cross-platform CI (Ubuntu, macOS, Windows)
```

---

## Security & Hardening

- **Process Isolation**: `contextIsolation: true` and `nodeIntegration: false` across both main and editor windows; all filesystem/OS actions go through `preload.js`.
- **Navigation Guards**: External window navigation is blocked via `will-navigate` and `setWindowOpenHandler`.
- **IPC Input Validation**:
  - `open-url` permits `http:` and `https:` URLs only (`isAllowedExternalUrl`).
  - `save-files` and `open-folder` validate child folder names to prevent directory traversal (`resolveSafeFolderPath`).
  - `delete-file` verifies the target is a regular file (`lstatSync().isFile()`).
- **SVG Sanitization**: Untrusted SVG markup is stripped of `<script>` tags, inline event attributes (`on*=`), and `javascript:`/`vbscript:` hrefs prior to preview and PNG export.

To report a security vulnerability, please follow [SECURITY.md](SECURITY.md).

---

## Roadmap

- [ ] Configurable output filenames & export presets (English/custom templates, JSON metadata manifest)
- [ ] Optional pixel-diff & overlay slider between reference image and rendered SVG
- [ ] Full English/Chinese UI language switcher inside the app
- [ ] Automated cross-platform release artifacts via GitHub Actions

---

## Contributing

Contributions, bug reports, and feature requests are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## License

Released under the [MIT License](LICENSE).
