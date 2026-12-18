# Contributing to SvgTools

Thank you for your interest in contributing to **SvgTools**! Contributions of all kinds—bug fixes, cross-platform improvements, editor features, tests, and documentation—are welcome.

## Development Setup

1. Fork the repository and clone your fork:
   ```bash
   git clone https://github.com/<your-username>/SvgTools.git
   cd SvgTools
   npm install
   ```
2. Run syntax checks and unit tests before and after making changes:
   ```bash
   npm run lint
   npm test
   ```
3. Launch the Electron app locally to verify UI changes:
   ```bash
   npm start
   ```

## Guidelines

- Keep Electron security boundaries intact: never enable `nodeIntegration` or bypass `preload.js` IPC validation.
- Place pure, testable business logic and input validators in `src/` with accompanying unit tests in `test/`.
- Avoid hardcoding OS-specific paths (`\` vs `/`, user directories); use Node's `path` module and Electron's `app.getPath(...)`.
- Keep pull requests focused and describe how you tested the change across platforms.

## Pull Request Process

1. Create a feature branch from `main`.
2. Ensure `npm run lint` and `npm test` pass cleanly.
3. Open a pull request using the PR template and link any related issue.
