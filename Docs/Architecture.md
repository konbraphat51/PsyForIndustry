# Architecture

[日本語版](Architecture.ja.md)

## Layers

| Folder           | Responsibility                                                                                                                                 |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/Views`      | One page per route; only presentation and wiring                                                                                               |
| `src/Components` | Small reusable pieces (badges, source list, mock UI, language switch); `Scenes/` holds the Stage 1 case pictures, `Stage3/` the Stage 3 phases |
| `src/Logic`      | Pure scoring and rule functions, covered by Vitest                                                                                             |
| `src/Crowd`      | `CrowdProvider` interface and the predefined-value `PresetCrowd`                                                                               |
| `src/Data`       | Content: cases, Stage 3 real cases, design pairs (bilingual)                                                                                   |
| `src/Store`      | Reactive progress synced to localStorage                                                                                                       |
| `src/I18n`       | Current locale, message catalogs (`MessagesEn`, `MessagesJa`), `t()`                                                                           |

## Class diagram

```mermaid
classDiagram
  class CrowdProvider {
    <<interface>>
    +getPredictions(caseId) Promise~Prediction[]~
    +getDetectionRate() Promise~number~
  }
  class PresetCrowd {
    +getPredictions(caseId)
    +getDetectionRate()
  }
  CrowdProvider <|.. PresetCrowd
  PresetCrowd ..> CrowdPresets : predefined guesses per case
  class Stage1Score {
    +scoreCase()
    +summarizeCrowd()
    +summarizeStage1()
  }
  class Stage2 {
    +planSwaps()
    +scoreDetection()
  }
  class Stage3 {
    +countRemainingTickets()
    +canOpenQuestion()
    +openQuestion()
    +countOpenedKeys()
  }
  class RealCases {
    +realCases RealCase[]
  }
  class Progress {
    +progress reactive
    +resetStage()
    +resetAll()
  }
  class Translate {
    +t(key, params)
  }
  class Locale {
    +locale ref
  }
  Translate ..> Locale
  Stage1View ..> CrowdProvider
  Stage1View ..> Stage1Score
  Stage2View ..> Stage2
  Stage3View ..> Stage3
  Stage3View ..> RealCases
  SummaryView ..> Stage3
  Stage1View ..> Progress
  Stage2View ..> Progress
  Stage3View ..> Progress
  SummaryView ..> Progress
```

## Sequence: Stage 1 answer

```mermaid
sequenceDiagram
  actor User
  participant View as Stage1View
  participant Crowd as CrowdProvider
  participant Score as Stage1Score
  participant Store as Progress
  View->>Crowd: getPredictions(caseId) for every case (on mount)
  User->>View: choose winner, effect, confidence, "Check answer"
  View->>Store: save answer (auto-persisted to localStorage)
  View->>Score: summarizeCrowd(), scoreCase()
  Score-->>View: errors of you and of the crowd
  View-->>User: answer, crowd comparison, story, sources
```

## Sequence: Stage 2 (choice blindness)

```mermaid
sequenceDiagram
  actor User
  participant View as Stage2View
  participant Logic as Stage2
  participant Store as Progress
  User->>View: phase 1: choose one design of each of 8 pairs
  View->>Logic: planSwaps(pairs, 3, 2, seeded rng)
  Logic-->>View: 3 trials, 2 of them swapped
  User->>View: phase 2: write a reason for each (swapped designs shown as "your choice")
  User->>View: phase 3: answer "was it swapped?" for each pair
  View->>Logic: scoreDetection(trials, noticed)
  View-->>User: reveal with simulated detection rate and sources
  View->>Store: every step is persisted
```

## Sequence: Stage 3 (ask, then decide)

```mermaid
sequenceDiagram
  actor User
  participant View as Stage3View
  participant Logic as Stage3
  participant Store as Progress
  View-->>User: CaseBriefing: disguised name, era, memo
  User->>View: "Start asking"
  loop until tickets run out or "Go on to decide"
    User->>View: open a card (QuestionBoard)
    View->>Logic: openQuestion(case, openedIds, id)
    View->>Store: save openedIds and phase
  end
  User->>View: choose a decision and confidence (DecisionForm)
  View-->>User: OutcomeColumns: what you knew vs. what came out later, feedback
  User->>View: "Reveal the real case"
  View->>Logic: countOpenedKeys(case, openedIds)
  View-->>User: CaseReveal: real name, hidden names, key questions, checks, sources
```

Each case's phase (`briefing` → `questions` → `decision` → `outcome` → `reveal`) is saved in `progress.stage3.answers[caseId]`. The summary shows a case only after its reveal, so it never spoils a real name.

## Localization

UI text lives in `src/I18n/MessagesEn.ts` (source) and `MessagesJa.ts` (typed to contain every key). Content data uses `LocalizedText` (`{ en, ja }`) and `localize()`. The chosen language is stored in localStorage. To add a language, extend `LOCALES`, add a catalog, and add a value per `LocalizedText`.
