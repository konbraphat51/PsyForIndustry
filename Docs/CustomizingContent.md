# Customizing content

[日本語版](CustomizingContent.ja.md)

## Replacing the dummy cases (`src/Data/Cases.ts`)

Each element of `cases` is one Stage 1 case.

| Field                                        | Meaning                                                          |
| -------------------------------------------- | ---------------------------------------------------------------- |
| `id`                                         | Unique id (also seeds the simulated crowd)                       |
| `title` / `variantA` / `variantB` / `metric` | Texts shown on screen, as `{ en, ja }`                           |
| `winner`                                     | `"A"`, `"B"` or `"none"`                                         |
| `effectPct`                                  | Change of B relative to A (%); the slider range is ±20           |
| `story`                                      | Explanation shown on the answer screen, as `{ en, ja }`          |
| `source`                                     | Citation string; `null` for dummies                              |
| `verified`                                   | `true` for real cases; `false` shows the "Demo dummy case" badge |

1. Edit the element, or add or remove elements of the same shape.
2. Keep `winner` and `effectPct` consistent (`"none"` means `effectPct` near 0).
3. Run `pnpm dev` to look at it, then `pnpm test`.

**Caution:** when adding a real case, always fill `source` and set `verified: true`. Do not invent results attributed to real company names.

## Other places

- Tool name: `src/Config.ts`; all UI text: `src/I18n/Messages*.ts`
- Decision memos (sentences, planted bugs, explanations): `src/Data/Memos.ts`
- Stage 2 design pairs: `src/Data/DesignPairs.ts` (rendering in `src/Components/DesignMock.vue`)
- Crowd aggregation: implement `CrowdProvider` (`src/Crowd/CrowdProvider.ts`) and switch it in `src/Crowd/CrowdFactory.ts`

## Stage 3 scoring

- Each bug is judged per "sentence + question". The comparison bug of memo 1 may be tagged on S2 or S3.
- A right sentence with a wrong question earns half credit.
- Tags on sentences without a bug are false alarms and lower the score.
- Accuracy = (hits + 0.5 × partials) ÷ (bugs + false alarms).
