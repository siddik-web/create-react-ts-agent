# create-react-ts-agent

Scaffold a **React 19 + TypeScript + Vite** project with an **AI "Senior Engineer" agent** configuration
already wired in. Works with any AI tool that accepts system prompts or workspace rules (Claude, ChatGPT,
Copilot, Cursor, CodeGPT, …).

## Quick start

```bash
npx create-react-ts-agent my-app
cd my-app
npm install
npm run dev
```

The CLI needs Node.js 22.12+ (generated projects: 22.22.2+, 24.15+ or 26+). The tool has no runtime dependencies.

### Options

| Flag            | Description                                              |
| --------------- | -------------------------------------------------------- |
| `project-name`  | Directory to create (default `react-ts-agent`). `.` = current directory |
| `-f, --force`   | Overwrite files that already exist (otherwise it refuses) |
| `--install`     | Run the package manager's install after scaffolding      |
| `--dry-run`     | List the files that would be written, write nothing      |
| `-h`, `-v`      | Help, version                                            |

Existing files are never overwritten without `--force`, and files that aren't part of the template are
never touched.

## What you get

```
my-app/
├── soul.md  Agent.md  system.md  review.md  refactor.md   # the AI agent
├── .vscode/ai-rules.md                                    # workspace rules for VS Code AI tools
├── index.html  vite.config.ts  tsconfig.json
├── eslint.config.js  .prettierrc.json  .editorconfig  .gitignore
└── src/
    ├── main.tsx  App.tsx  index.css
    ├── components/   Button (+ test)
    ├── hooks/        useCounter (+ test)
    ├── services/     apiService: typed fetch with AbortSignal and HttpError (+ test)
    ├── types/
    └── test/         Vitest setup
```

Tooling: strict TypeScript, ESLint 9 flat config (typescript-eslint strict, jsx-a11y, react-hooks),
Prettier, Vitest + Testing Library. Scripts: `dev`, `build`, `preview`, `lint`, `format`, `typecheck`, `test`.

### Using the agent files

| File                  | Use it as                                           |
| --------------------- | --------------------------------------------------- |
| `system.md`           | System instructions                                 |
| `soul.md`, `Agent.md` | Persistent context: principles and persona          |
| `review.md`           | Prompt prefix: paste code after it for a review     |
| `refactor.md`         | Prompt prefix: paste code after it to refactor      |
| `.vscode/ai-rules.md` | Workspace rules for VS Code AI extensions           |

Edit them freely; they are plain Markdown and are meant to be tailored to your team.

## Development

```bash
npm test            # unit tests for the CLI (fast)
npm run test:e2e    # scaffold + install + lint/typecheck/test/build the generated app (slow, needs network)
```

Templates live in [`template/`](template). Files named `_gitignore` are renamed to `.gitignore` on copy
(npm drops real `.gitignore` files from published packages). `{{name}}` is substituted in `package.json`,
`index.html` and `README.md`. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
