# Psy4Industry

[日本語版 (README.ja.md)](README.ja.md)

Psy4Industry is a browser prototype of a recurring-education tool for working adults. It lets you try, in 30–40 minutes, four parts of a half-day workshop that builds the habit of checking cheaply and quickly whether something will sell or be easy to use.

> **This is a prototype. All figures about "other participants" are simulated.** Every quiz case and every Stage 3 and Stage 4 case is real and published, with its sources shown on screen.

- Stage 1: guessing quiz "Which one won?" (you vs. 30 simulated participants)
- Stage 2: design preference test (a choice-blindness experiment: what you say vs. what you do)
- Stage 3: ask, then decide. Read a memo from a real past decision under a disguised name, spend 3 question tickets to uncover what it leaves out, decide, then see what really happened and the real case. The reveal links each question to the 4 checks (compared with what? / tested on whom? / measured what? / how many times?)
- Stage 4: how you measure changes the answer. Before seeing any result, set (and lock) the lowest ROI at which you would keep an ad, then check it with three methods of rising effort: look at the data you have, refine the analysis, turn the ads off and compare. A number line shows how the same criterion can give opposite decisions. An optional second round replays the idea with the 1936 poll
- Summary: results, a printable checklist, JSON download, reset

The UI is in English by default and can be switched to Japanese from the header. There is no server, login or external communication; results are kept only in the browser's localStorage.

Tech stack: Vite + Vue 3 + TypeScript, vue-router (hash mode), Vitest. No UI or state library.

## Setup (from `git clone`)

Requirements: Node.js 20+ and [pnpm](https://pnpm.io/).

```powershell
git clone https://github.com/konbraphat51/PsyForIndustry.git
cd PsyForIndustry
pnpm install
pnpm dev        # http://localhost:5173
```

## Running again

```powershell
cd PsyForIndustry
pnpm dev
```

Run `pnpm install` again only after `package.json` or `pnpm-lock.yaml` changed.

## Important CLIs

| Command             | What it does                            |
| ------------------- | --------------------------------------- |
| `pnpm dev`          | Start the dev server                    |
| `pnpm test`         | Run the unit tests (Vitest)             |
| `pnpm build`        | Type-check and build into `dist/`       |
| `pnpm preview`      | Serve the built site locally            |
| `pnpm format`       | Format everything with Prettier         |
| `pnpm format:check` | Check formatting without changing files |

If `pnpm test` fails under Git Bash with "failed to find the current suite", run it from PowerShell.

## Publishing to GitHub Pages

Routing uses the URL hash (`/#/stage1`), so no redirect configuration is needed. The `base` path comes from the `VITE_BASE` environment variable (default `./`); copy `.env.example` to `.env` to set it locally.

1. In the repository, open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
2. Push to `main`. [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) runs the tests, builds with `VITE_BASE=/PsyForIndustry/` and publishes.
3. The site appears at `https://konbraphat51.github.io/PsyForIndustry/`.

If you rename the repository, change `VITE_BASE` in the workflow too. For a manual build: `$env:VITE_BASE = "/PsyForIndustry/"; pnpm build` and publish `dist/`.

## Adding a Stage 4 case

Stage 4 cases live in `src/Data/MethodComparison.ts` (`methodComparisonCases`; the first is the main case, the second the optional round). Add an element with the disguised and real names, the criterion slider range, the `estimates` in the order they are revealed (value and optional 95% CI, effort described in words only, never money), the explanation, the mandatory `notes` and the `sources`. Use only published figures. Then add the case's give-away words to `spoilers` in `src/Logic/Stage4.test.ts`. Field-by-field details: [Customizing content](Docs/CustomizingContent.md#editing-the-stage-4-cases-srcdatamethodcomparisonts).

## Documentation

- [Architecture (class and sequence diagrams)](Docs/Architecture.md)
- [Customizing content: editing the quiz cases, Stage 3 and Stage 4 cases and designs](Docs/CustomizingContent.md)

Each document also has a Japanese version (`*.ja.md`).
