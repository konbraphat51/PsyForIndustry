# Customizing content

[日本語版](CustomizingContent.ja.md)

## Editing the quiz cases (`src/Data/Cases.ts`)

Each element of `cases` is one Stage 1 case.

| Field                   | Meaning                                                                                                                           |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `id`                    | Unique id (also the key of the predefined crowd guesses)                                                                          |
| `title`                 | The case as a question to the player (e.g. "Do longer ad headlines earn more?"), as `{ en, ja }`                                  |
| `context`               | The situation (who tried what), without revealing the result, as `{ en, ja }`                                                     |
| `scene`                 | Picture drawn for A and B (`adHeadline`, `adColor`, `resultCount`, `newTab`, `appBanner`; components in `src/Components/Scenes/`) |
| `nameA` / `nameB`       | Short names of the variants (shown on the pictures and answer buttons), as `{ en, ja }`                                           |
| `variantA` / `variantB` | One-sentence descriptions of the variants, as `{ en, ja }`                                                                        |
| `metric`                | What was compared, as a noun that fits "Which one won on {metric}?", as `{ en, ja }`                                              |
| `winner`                | `"A"`, `"B"` or `"none"`                                                                                                          |
| `effectPct`             | Change of B relative to A (%); the slider range is ±20                                                                            |
| `story`                 | Explanation shown on the answer screen, as `{ en, ja }`                                                                           |
| `source`                | Citation of the published result (required)                                                                                       |

1. Edit the element, or add or remove elements of the same shape.
2. Keep `winner` and `effectPct` consistent (`"none"` means `effectPct` near 0).
3. For a new kind of picture, add a component to `src/Components/Scenes/`, add its key to `CaseScene` in `src/Types.ts`, and register it in `src/Components/VariantDiagram.vue`.
4. Run `pnpm dev` to look at it, then `pnpm test`.

Writing tips: use everyday words, explain the situation before the variants, and avoid jargon such as "metric" or "conversion".

**Rule:** every case must be a real, published experiment. Take `winner`, `effectPct` and the facts in `story` from the source, and cite it in `source`. Do not add made-up cases or invent numbers; if the source gives no exact figure, say so in `story`.

## Other places

- Tool name: `src/Config.ts`; all UI text: `src/I18n/Messages*.ts`
- Predefined guesses of the "other participants" (30 per case id): `src/Data/CrowdPresets.ts`
- Stage 2 design pairs: `src/Data/DesignPairs.ts` (rendering in `src/Components/DesignMock.vue`)
- Crowd aggregation: implement `CrowdProvider` (`src/Crowd/CrowdProvider.ts`) and switch it in `src/Crowd/CrowdFactory.ts`

## Editing the Stage 3 cases (`src/Data/RealCases.ts`)

Each element of `realCases` is one Stage 3 case: a real, documented decision, played under a disguised name. The stage is driven only by this data, so adding a case needs no code change.

| Field            | Meaning                                                                                                        |
| ---------------- | -------------------------------------------------------------------------------------------------------------- |
| `id`             | Unique id (key of the saved progress); must not hint at the real name                                          |
| `difficulty`     | 1–3, shown as ☆                                                                                                |
| `disguisedName`  | Name shown during play, as `{ en, ja }`                                                                        |
| `realName`       | Real name, shown only in the reveal                                                                            |
| `era`            | Time and place, e.g. "1930s, US presidential election"                                                         |
| `memo`           | The plausible-looking decision memo                                                                            |
| `decisionPrompt` | The question to the player, e.g. "You are the editor-in-chief. Do you print this prediction?"                  |
| `questions`      | Exactly 6 question cards (see below)                                                                           |
| `tickets`        | How many cards the player may open (3)                                                                         |
| `options`        | Exactly 3 decisions, each with `label` and `feedback` (shown after deciding)                                   |
| `outcome`        | What actually happened                                                                                         |
| `hindsightFacts` | Facts not knowable at decision time, each with `text` and a page-level `source` (sources appear in the reveal) |
| `maskedNames`    | Stand-ins used during play (`masked`, e.g. "Incumbent A") and the real names (`real`); listed in the reveal    |
| `sources`        | Full citations                                                                                                 |

Each question card (`CaseQuestion`):

| Field              | Meaning                                                                                                           |
| ------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `label`            | The question on the card                                                                                          |
| `availability`     | `"decision-time"` (a fact available then) or `"no-record"` (shown greyed out with "Not knowing is itself a clue") |
| `answer`           | Shown once opened. For `"no-record"`, do not add guesses                                                          |
| `isKey`            | A question that mattered most; the summary shows how many key cards were opened                                   |
| `relatedQuestions` | The checks it **mainly** relates to (`comparison`, `target`, `metric`, `trials`); shown only in the reveal        |
| `revealNote`       | Optional comment in the reveal (used for non-key cards)                                                           |
| `source`           | Optional citation for the answer                                                                                  |

**Rules:**

- Use only facts from the cited sources; never invent facts or figures.
- Nothing shown before the reveal (`disguisedName`, `era`, `memo`, `decisionPrompt`, card labels and answers, `options`, `outcome`, hindsight `text`, `maskedNames.masked`) may contain the real name or a proper noun that gives it away (people, companies, publications, paper authors). Replace them with stand-ins and list them in `maskedNames`.
- Add the case's give-away words to `spoilers` in `src/Logic/Stage3.test.ts`; `pnpm test` fails if any appears before the reveal, or if a case has no entry.

There is no right/wrong grading: the result screen and reveal only show how the decision relates to what happened.

## Editing the Stage 4 texts and missions

Stage 4 has no hand-written effect sizes: every number on screen is computed from `src/Data/ManyLabs1.json` (see the README for how it is built).

- **Effect texts**: `src/Data/Stage4Effects.ts`, one entry per effect id. Fields: `name` (card label), `scene` (the business situation), `summary` (2–3 sentences on what participants saw), `treatment` / `comparison` (group names), `outcome` (what is measured), `source` (the original study).
- **Missions**: `MISSIONS` in `src/Stage4/Missions.ts` (M1 effect and tolerance T, M2 effect and goal, M3 boss plan, seed and limit B). After changing them, rerun `node Scripts/AnalyzeManyLabs1.mjs` and check section 8 of `Docs/ManyLabs1Analysis.md` (pass rates of each plan).
- **Effect coding**: which condition is the treatment and how each outcome is coded is decided in `Scripts/PreprocessManyLabs1.mjs`; the meaning of each code is in the analysis report, section 2.

**Rules:**

- Never write an effect size or other result into text; show only numbers computed from the data.
- Summarize the original studies; do not translate their question wording in full.
- Cite only original studies that appear in the reference list of Klein et al. (2014).
- If the meaning or coding of a variable is unclear, check the codebook and the raw answers before using it; do not guess.
