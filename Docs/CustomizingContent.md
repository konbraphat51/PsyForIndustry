# Customizing content

[日本語版](CustomizingContent.ja.md)

## Replacing the dummy cases (`src/Data/Cases.ts`)

Each element of `cases` is one Stage 1 case.

| Field                   | Meaning                                                                                                                                |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `id`                    | Unique id (also the key of the predefined crowd guesses)                                                                               |
| `title`                 | The case as a question to the player (e.g. "Do longer ad headlines earn more?"), as `{ en, ja }`                                       |
| `context`               | The situation (who tried what), without revealing the result, as `{ en, ja }`                                                          |
| `scene`                 | Picture drawn for A and B (`adHeadline`, `buttonColor`, `emailSubject`, `formFields`, `popup`; components in `src/Components/Scenes/`) |
| `nameA` / `nameB`       | Short names of the variants (shown on the pictures and answer buttons), as `{ en, ja }`                                                |
| `variantA` / `variantB` | One-sentence descriptions of the variants, as `{ en, ja }`                                                                             |
| `metric`                | What was compared, as a noun that fits "Which one won on {metric}?", as `{ en, ja }`                                                   |
| `winner`                | `"A"`, `"B"` or `"none"`                                                                                                               |
| `effectPct`             | Change of B relative to A (%); the slider range is ±20                                                                                 |
| `story`                 | Explanation shown on the answer screen, as `{ en, ja }`                                                                                |
| `source`                | Citation string; `null` for dummies                                                                                                    |
| `verified`              | `true` for real cases; `false` shows the "Made-up example" badge                                                                       |

1. Edit the element, or add or remove elements of the same shape.
2. Keep `winner` and `effectPct` consistent (`"none"` means `effectPct` near 0).
3. For a new kind of picture, add a component to `src/Components/Scenes/`, add its key to `CaseScene` in `src/Types.ts`, and register it in `src/Components/VariantDiagram.vue`.
4. Run `pnpm dev` to look at it, then `pnpm test`.

Writing tips: use everyday words, explain the situation before the variants, and avoid jargon such as "metric" or "conversion".

**Caution:** when adding a real case, always fill `source` and set `verified: true`. Do not invent results attributed to real company names.

## Other places

- Tool name: `src/Config.ts`; all UI text: `src/I18n/Messages*.ts`
- Predefined guesses of the "other participants" (30 per case id): `src/Data/CrowdPresets.ts`
- Memos (sentences, planted weak points, explanations): `src/Data/Memos.ts`
- Stage 2 design pairs: `src/Data/DesignPairs.ts` (rendering in `src/Components/DesignMock.vue`)
- Crowd aggregation: implement `CrowdProvider` (`src/Crowd/CrowdProvider.ts`) and switch it in `src/Crowd/CrowdFactory.ts`

## Stage 3 scoring

- Each bug is judged per "sentence + question". The comparison bug of memo 1 may be tagged on S2 or S3.
- A right sentence with a wrong question earns half credit.
- Tags on sentences without a weak point are false alarms and lower the score.
- Accuracy = (hits + 0.5 × partials) ÷ (bugs + false alarms).
