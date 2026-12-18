# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| 1.1.x   | Yes       |
| < 1.1.0 | No        |

## Security Model

SvgTools processes untrusted SVG markup and local image files inside an Electron desktop application. Key defenses include:

- `contextIsolation: true` and `nodeIntegration: false` on all BrowserWindows.
- Strict `http:`/`https:` protocol allowlisting before opening external URLs.
- Path traversal validation on child output folder names and regular-file checks on delete operations.
- SVG sanitization stripping `<script>` elements, inline `on*` event attributes, and `javascript:`/`vbscript:` URLs prior to rendering and PNG export.

## Reporting a Vulnerability

Please **do not** report security vulnerabilities in public GitHub issues.

Instead, please report them privately using GitHub's **Private Vulnerability Reporting** (Security tab → *Report a vulnerability*) or by contacting the maintainer directly via GitHub. Include reproduction steps, a minimal proof-of-concept SVG or input if applicable, and affected versions. We aim to acknowledge reports within 72 hours.
