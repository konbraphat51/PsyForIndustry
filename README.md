# Psy4Industry

[日本語版 (README.ja.md)](README.ja.md)

Psy4Industry is a browser prototype of a recurring-education tool for working adults. It lets you try, in 20–25 minutes, four parts of a half-day workshop that builds the habit of checking cheaply and quickly whether something will sell or be easy to use.

> **This is a prototype. All figures about "other participants" are simulated.** Every quiz case and every Stage 3 case is real and published, with its sources shown on screen. Stage 4 runs on real experiment data (Many Labs 1).

- Stage 1: guessing quiz "Which one won?" (you vs. 30 simulated participants)
- Stage 2: design preference test (a choice-blindness experiment: what you say vs. what you do)
- Stage 3: ask, then decide. Read a memo from a real past decision under a disguised name, spend 3 question tickets to uncover what it leaves out, decide, then see what really happened and the real case. The reveal links each question to the 4 checks (compared with what? / tested on whom? / measured what? / how many times?)
- Stage 4: experiment planning workshop (real data). Pick what to test, whom to compare with and how many people to use, try it on the Many Labs 1 data (36 venues, 6,344 people) and see your result next to the "true effect" (all venues, everyone), with the biggest cause of the gap and a breakdown into five parts that always add up: overall true effect + difference from narrowing who + difference between venues + bias from how you compared + chance. Three guided challenges (hit the true effect, show the opposite with a misleading comparison, fix the boss's plan by changing one choice) plus free play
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

## Stage 4 data (Many Labs 1)

The app ships the preprocessed data `src/Data/ManyLabs1.json`, so nothing else is needed to run it. To rebuild it from the original files:

1. Download the OSF storage archive of Many Labs 1 (project page: https://osf.io/ydpbf/; the archive used here is `pqf9r-osfstorage-archive.zip`) and put it in `data/raw/manylabs1/`. `data/raw/` is git-ignored; the original files are not committed.
2. Extract it and the inner `Datasets.zip`, then run the scripts (Node.js 22.18+ for the analysis script, which imports the TypeScript logic directly):

```powershell
Expand-Archive data/raw/manylabs1/pqf9r-osfstorage-archive.zip data/raw/manylabs1/extracted
Expand-Archive data/raw/manylabs1/extracted/Datasets.zip data/raw/manylabs1/extracted
node Scripts/PreprocessManyLabs1.mjs   # writes src/Data/ManyLabs1.json
node Scripts/AnalyzeManyLabs1.mjs      # writes Docs/ManyLabs1Analysis.md and .ja.md
```

The preprocessing keeps only the six effects used (sunk costs, category scales, quote attribution, norm of reciprocity, allowed/forbidden, gain/loss framing) and the shared columns (venue, US or not, online or not, sex, age), as integer codes with their code tables in the same JSON. The analysis report checks the overall effects against the paper (all six test statistics match) and explains how the mission numbers (M1 tolerance T, M2 goal, M3 limit B) were chosen; they live in `src/Stage4/Missions.ts`. If you change the data or the missions, rerun the analysis script.

**Sources and license.** Data: Klein, R. A., et al. (2014). Investigating variation in replicability: A "Many Labs" replication project. _Social Psychology_, 45(3), 142–152. Data paper: Klein, R. A., et al. (2014). Data from Investigating Variation in Replicability. _Journal of Open Psychology Data_, 2(1), e4. The data are released under CC0. The participants were university study volunteers and online helpers, not company customers; the business scenes in Stage 4 are this tool's reading of each experiment.

## Publishing to GitHub Pages

Routing uses the URL hash (`/#/stage1`), so no redirect configuration is needed. The `base` path comes from the `VITE_BASE` environment variable (default `./`); copy `.env.example` to `.env` to set it locally.

1. In the repository, open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
2. Push to `main`. [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) runs the tests, builds with `VITE_BASE=/PsyForIndustry/` and publishes.
3. The site appears at `https://konbraphat51.github.io/PsyForIndustry/`.

If you rename the repository, change `VITE_BASE` in the workflow too. For a manual build: `$env:VITE_BASE = "/PsyForIndustry/"; pnpm build` and publish `dist/`.

## Documentation

- [Architecture (class and sequence diagrams)](Docs/Architecture.md)
- [Customizing content: editing the quiz cases, Stage 3 cases, Stage 4 texts and missions, and designs](Docs/CustomizingContent.md)
- [Many Labs 1 pre-analysis for Stage 4 (generated)](Docs/ManyLabs1Analysis.md)

Each document also has a Japanese version (`*.ja.md`).
