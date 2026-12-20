# アーキテクチャ

[English](Architecture.md)

## レイヤー

| フォルダ         | 責務                                                                                                                                                              |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/Views`      | ルートごとのページ。表示と配線のみ                                                                                                                                |
| `src/Components` | 再利用する小さな部品（バッジ、出典、モックUI、言語切替）。`Scenes/` はステージ 1 の事例の図、`Stage3/`・`Stage4/` は各ステージの段階、`NumberLine` は汎用の数直線 |
| `src/Logic`      | 純粋な採点・ルール関数。Vitest でテスト                                                                                                                           |
| `src/Crowd`      | `CrowdProvider` インターフェースと、事前定義の値を返す `PresetCrowd`                                                                                              |
| `src/Data`       | 内容：事例・ステージ 3 と 4 の実例・デザイン案（日英）                                                                                                            |
| `src/Store`      | localStorage と同期するリアクティブな進捗                                                                                                                         |
| `src/I18n`       | 現在の言語、メッセージ（`MessagesEn`・`MessagesJa`）、`t()`                                                                                                       |

## クラス図

[English 版](Architecture.md#class-diagram) の図と同じです（Mermaid）。`CrowdProvider` を実装した `PresetCrowd` を `Crowd/CrowdFactory.ts` で差し替えると、本物の集計に置き換えられます。

```mermaid
classDiagram
  class CrowdProvider {
    <<interface>>
    +getPredictions(caseId) Promise~Prediction[]~
    +getDetectionRate() Promise~number~
  }
  class PresetCrowd
  CrowdProvider <|.. PresetCrowd
  PresetCrowd ..> CrowdPresets : 事例ごとの事前定義の予想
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
  Translate ..> Locale
```

## シーケンス：ステージ 2（選択盲）

```mermaid
sequenceDiagram
  actor User as 利用者
  participant View as Stage2View
  participant Logic as Stage2
  participant Store as Progress
  User->>View: フェーズ1：8組それぞれで好きな案を選ぶ
  View->>Logic: planSwaps(組, 3, 2, シード付き乱数)
  Logic-->>View: 3組（うち2組を入れ替え）
  User->>View: フェーズ2：理由を書く（入れ替え組は別の案が「選んだ案」として表示）
  User->>View: フェーズ3：組ごとに「入れ替わっていたか」に答える
  View->>Logic: scoreDetection(試行, 回答)
  View-->>User: 種明かし（シミュレーションの検出率・出典）
  View->>Store: 各ステップを保存
```

## シーケンス：ステージ 3（質問して判断する）

```mermaid
sequenceDiagram
  actor User as 参加者
  participant View as Stage3View
  participant Logic as Stage3
  participant Store as Progress
  View-->>User: CaseBriefing：伏せ名・年代・メモ
  User->>View: 「質問を始める」
  loop 券を使い切るか「判断に進む」まで
    User->>View: カードを開ける（QuestionBoard）
    View->>Logic: openQuestion(case, openedIds, id)
    View->>Store: openedIds と段階を保存
  end
  User->>View: 判断と自信度を選ぶ（DecisionForm）
  View-->>User: OutcomeColumns：判断時点で得た情報と、後から分かったこと、フィードバック
  User->>View: 「種明かしを見る」
  View->>Logic: countOpenedKeys(case, openedIds)
  View-->>User: CaseReveal：実名・伏せた名前・鍵の質問・関係する問い・出典
```

事例ごとの段階（`briefing` → `questions` → `decision` → `outcome` → `reveal`）は `progress.stage3.answers[caseId]` に保存します。まとめには種明かし後の事例だけを出すので、実名がネタバレになることはありません。

## シーケンス：ステージ 4（測り方が結論を変える）

```mermaid
sequenceDiagram
  actor User as 参加者
  participant View as Stage4View
  participant Logic as Stage4
  participant Store as Progress
  View-->>User: CaseIntro：伏せ名・状況
  User->>View: 基準（スライダー）と予想を選び「確定する」
  View->>Logic: lockCriterion(case, run)
  View->>Store: locked = true（以後、基準と予想は変更不可）
  loop 方法ごと（手軽な順）
    View-->>User: MethodStep と NumberLine：推計・信頼区間・基準による判断
    alt 「この結果で判断する」
      View->>Logic: decideAtCurrent(case, run)
    else 「もっと確かめる」
      View->>Logic: showNextEstimate(case, run)
    end
  end
  Note over View: 判断後も、残りの方法の結果を必ず見せる
  View->>Logic: buildComparisonMessage(case, criterion, locale)
  View-->>User: ComparisonPanel：全推計の数直線・メッセージ・予想・判断・必須の注記
  View-->>User: ExplanationPanel → ReflectionForm（本編のみ）→ MethodReveal
```

各事例の状態（`intro` → `criterion` → `steps` → `comparison` → `explanation` → `reflection` → `reveal`）は `progress.stage4.runs[caseId]` に、表示中の事例は `progress.stage4.current` に保存します。2 周目には振り返りがないため、`reflection` を飛ばします。

## 多言語化

UI 文言は `src/I18n/MessagesEn.ts`（原文）と `MessagesJa.ts`（全キーを持つことを型で保証）にあります。内容データは `LocalizedText`（`{ en, ja }`）と `localize()` を使います。選択した言語は localStorage に保存されます。言語を足すには、`LOCALES` の拡張、カタログの追加、各 `LocalizedText` への値の追加を行います。
