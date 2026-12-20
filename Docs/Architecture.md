# Architecture

[日本語版](Architecture.ja.md)

## Layers

| Folder           | Responsibility                                                                                                                                                                                   |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/Views`      | One page per route; only presentation and wiring                                                                                                                                                 |
| `src/Components` | Small reusable pieces (badges, source list, mock UI, language switch); `Scenes/` holds the Stage 1 case pictures, `Stage3/` and `Stage4/` the stage phases, `NumberLine` the generic number line |
| `src/Logic`      | Pure scoring and rule functions, covered by Vitest                                                                                                                                               |
| `src/Crowd`      | `CrowdProvider` interface and the predefined-value `PresetCrowd`                                                                                                                                 |
| `src/Data`       | Content: cases, Stage 3 and Stage 4 real cases, design pairs (bilingual)                                                                                                                         |
| `src/Store`      | Reactive progress synced to localStorage                                                                                                                                                         |
| `src/I18n`       | Current locale, message catalogs (`MessagesEn`, `MessagesJa`), `t()`                                                                                                                             |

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
  class Stage4 {
    +judgeEstimate()
    +hasVerdictFlip()
    +isInsideInterval()
    +findClosestEstimates()
    +computeTwoPartyShare()
    +buildComparisonMessage()
    +lockCriterion()
    +decideAtCurrent()
    +showNextEstimate()
  }
  class MethodComparison {
    +methodComparisonCases MethodComparisonCase[]
  }
  class NumberLine {
    <<component>>
    rows, criterion, axis range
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
  Stage4View ..> Stage4
  Stage4View ..> MethodComparison
  Stage4View ..> NumberLine
  MethodComparison ..> Stage4 : computeTwoPartyShare
  SummaryView ..> Stage4
  Stage4View ..> Progress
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

## Sequence: Stage 4 (how you measure changes the answer)

```mermaid
sequenceDiagram
  actor User
  participant View as Stage4View
  participant Logic as Stage4
  participant Store as Progress
  View-->>User: CaseIntro: disguised name, situation
  User->>View: set the criterion (slider) and a guess, "Lock it in"
  View->>Logic: lockCriterion(case, run)
  View->>Store: locked = true (criterion and guess never change again)
  loop each method, quickest first
    View-->>User: MethodStep and NumberLine: estimate, CI, verdict by the criterion
    alt "Decide with this result"
      View->>Logic: decideAtCurrent(case, run)
    else "Check more"
      View->>Logic: showNextEstimate(case, run)
    end
  end
  Note over View: after deciding, the remaining results are still shown
  View->>Logic: buildComparisonMessage(case, criterion, locale)
  View-->>User: ComparisonPanel: all estimates, message, guess, decision, mandatory notes
  View-->>User: ExplanationPanel → ReflectionForm (main case only) → MethodReveal
```

Each case's state (`intro` → `criterion` → `steps` → `comparison` → `explanation` → `reflection` → `reveal`) is saved in `progress.stage4.runs[caseId]`, and the case on screen in `progress.stage4.current`. The second round has no reflection, so `reflection` is skipped.

## Localization

UI text lives in `src/I18n/MessagesEn.ts` (source) and `MessagesJa.ts` (typed to contain every key). Content data uses `LocalizedText` (`{ en, ja }`) and `localize()`. The chosen language is stored in localStorage. To add a language, extend `LOCALES`, add a catalog, and add a value per `LocalizedText`.
