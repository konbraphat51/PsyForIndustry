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

Stage 3 must never show the Stage 4 results (the general-search-word ROI and sales figures, or who the ads worked for); `src/Logic/Stage3.test.ts` checks this too.

## Editing the Stage 4 cases (`src/Data/MethodComparison.ts`)

`methodComparisonCases[0]` is the main case and `[1]` the optional second round. The stage is driven only by this data.

| Field                   | Meaning                                                                                                    |
| ----------------------- | ---------------------------------------------------------------------------------------------------------- |
| `id`                    | Unique id (key of the saved progress)                                                                      |
| `disguisedName`         | Name shown during play                                                                                     |
| `realName`              | Real name, shown only in the reveal                                                                        |
| `intro`                 | The situation; must make sense even if Stage 3 was skipped                                                 |
| `criterionName`         | Short name used in generated messages, e.g. "ROI"                                                          |
| `criterionPrompt`       | The question for the slider                                                                                |
| `criterionHelp`         | Optional one-paragraph meaning of the criterion                                                            |
| `criterionRange`        | Slider `min`, `max`, `step`, `initial` (%)                                                                 |
| `verdictLabels`         | Labels for "at or above the criterion" (`meets`) and "below" (`fails`), e.g. continue / stop               |
| `predictionPrompt`      | Optional "what do you expect" question                                                                     |
| `predictionBins`        | Optional answer ranges (`min` inclusive, `max` exclusive, `null` = no top); a guess is required if present |
| `axis`                  | Fixed number line range and tick values (%); values outside are drawn as arrows at the edge                |
| `estimates`             | Methods in reveal order: `label`, `description`, `effortText` (words only, no money), `value`, optional CI |
| `estimates.showBand`    | Draw the CI band and say so when the criterion falls inside it                                             |
| `actual`                | Optional real result drawn as its own row (used by the second round)                                       |
| `explanation`           | Paragraphs of "why did they differ?"                                                                       |
| `notes`                 | Mandatory caveats, always shown under the comparison                                                       |
| `reflection`            | Optional free-text question and the follow-up sentence; skipped when `null`                                |
| `maskedNames`           | Stand-ins used during play and the real names; listed in the reveal                                        |
| `sources`, `sourceNote` | Full citations, and an optional note on what of the source is left out                                     |

**Rules:**

- Use only published figures; do not add money costs, sample sizes or method details the sources do not give.
- Nothing before the reveal may contain the real name or give-away proper nouns. Add those words to `spoilers` in `src/Logic/Stage4.test.ts`.
- The criterion is locked once confirmed. Only "Delete everything and start over" on the summary page clears it.
