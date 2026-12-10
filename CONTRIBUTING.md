# Contributing

Thanks for helping out! Issues and pull requests are welcome.

## Setup

```bash
git clone https://github.com/<your-username>/create-react-ts-agent.git
cd create-react-ts-agent
npm test
```

No install step is needed; the CLI has no dependencies.

## Making changes

- **CLI logic:** `setup-react-ts-agent.js`. Add or update tests in `test/cli.test.js`.
- **Generated project:** edit files in `template/`. Dependency versions in `template/package.json`
  must keep `npm run test:e2e` green. That script installs and builds a freshly generated app.
- Keep the CLI zero-dependency and compatible with the Node version in `engines`.
- Add a line to `CHANGELOG.md` under "Unreleased".

## Pull requests

1. Run `npm test` and, if you touched `template/`, `npm run test:e2e`.
2. Describe what changed and why.
3. CI must pass on Linux and Windows.

By contributing you agree that your contributions are licensed under the MIT License.

- [Code of Conduct](CODE_OF_CONDUCT.md) · [Security policy](SECURITY.md)
