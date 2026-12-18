# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-12-18

### Added
- Cross-platform default Desktop directory resolution via `get-default-path` IPC (`app.getPath('desktop')`).
- Pure helper module `src/core.js` with URL validation, path-traversal guards, MIME mapping (including `.svg`), Base64 data URL decoding, SVG sanitization, and platform-aware Chrome path lookup.
- Zero-dependency unit test suite (`test/core.test.js`) running with `node --test`, plus `npm run lint` and `npm test` scripts.
- Cross-platform GitHub Actions CI workflow (`.github/workflows/ci.yml`) across Ubuntu, macOS, and Windows.
- Standard open-source documentation: MIT `LICENSE`, English `README.md`, `README.zh-CN.md`, `CONTRIBUTING.md`, `SECURITY.md`, and GitHub Issue/PR templates.
- macOS and Linux build scripts (`build:mac`, `build:linux`) in `package.json`.

### Changed
- Strengthened SVG preview and rasterization sanitization in `editor.html` to remove inline `on*=` event handlers and `javascript:`/`vbscript:` links in addition to `<script>` blocks.
- Updated `open-folder` IPC to accept `(folderPath, subFolder)` cleanly across OS path separators instead of concatenating Windows backslashes in `renderer.html`.

### Fixed
- Fixed Base64 prefix stripping for `data:image/svg+xml;base64,...` payloads where `+` in the MIME subtype was previously not matched.
- Hardened `open-url` (allow `http:`/`https:` only), `save-files` (block directory traversal in folder names), and `delete-file` (regular files only).
- Removed hardcoded local Windows desktop path from `renderer.html` and cleaned up an obsolete temporary helper script.

## [1.0.0] - 2026-04-29

### Added
- Initial Electron workbench with batch image library, side-by-side reference vs. SVG comparison, numbered folder export, always-on-top toggle, and light/dark themes.
- Built-in split-pane SVG code editor with live preview, XML formatter, search highlighting, line comments, and PNG clipboard export.
