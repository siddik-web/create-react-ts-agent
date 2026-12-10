# Changelog

## 1.0.0

Rewritten from a single-file script into a publishable CLI with a real `template/` directory.

### Fixed
- Generated project had no `index.html`, so `dev` and `build` failed.
- `lint` script was broken: ESLint 9 dropped `--ext`, no flat config existed, and `@typescript-eslint` v6
  does not support ESLint 9. Now uses `eslint.config.js` with `typescript-eslint` v8.
- `Button` used Tailwind classes without Tailwind installed, let `{...props}` be overridden by a fixed
  `className`, and had no default `type="button"`.
- `tsconfig` used `moduleResolution: node` for a Vite project, lacked `vite/client` types and did not
  cover `vite.config.ts`.
- The script silently overwrote existing files and always wrote to `./react-ts-agent`.
- `apiService` had no HTTP error handling or cancellation; replaced axios with `fetch` + `AbortSignal`.
- README had a broken code fence and unrendered formatting.

### Added
- CLI: project name argument, `--force`, `--dry-run`, `--install`, `--help`, `--version`,
  package-name validation, Node version check, non-zero exit codes on failure.
- Generated project: `.gitignore`, Prettier, EditorConfig, Vitest + Testing Library tests,
  jsx-a11y and react-hooks lint rules, project README, React 19 and Vite 7.
- Repo: tests, GitHub Actions CI (Linux + Windows, Node 20/22/24, e2e), MIT license, contributing guide.
