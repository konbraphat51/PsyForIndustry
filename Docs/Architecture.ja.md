# アーキテクチャ

[English](Architecture.md)

## レイヤー

| フォルダ         | 責務                                                                                                                                                                                                      |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/Views`      | ルートごとのページ。表示と配線のみ                                                                                                                                                                        |
| `src/Components` | 再利用する小さな部品（バッジ、出典、モックUI、言語切替）。`Scenes/` はステージ 1 の事例の図、`Stage3/` はステージ 3 の各段階、`Stage4/` はステージ 4 のカード・SVG のグラフ（点グラフ、滝グラフ）・パネル |
| `src/Logic`      | 純粋な採点・ルール関数。Vitest でテスト                                                                                                                                                                   |
| `src/Stage4`     | ステージ 4 の純粋関数（対象の絞り込み、会場ごとの群、シード付き抽出、計画の実行、5 項の内訳、ミッション）。Vitest でテストし、`Scripts/AnalyzeManyLabs1.mjs` からも使う                                   |
| `src/Crowd`      | `CrowdProvider` インターフェースと、事前定義の値を返す `PresetCrowd`                                                                                                                                      |
| `src/Data`       | 内容：事例・ステージ 3 の実例・デザイン案・ステージ 4 の効果の説明（日英）と、生成した `ManyLabs1.json`                                                                                                   |
| `src/Store`      | localStorage と同期するリアクティブな進捗                                                                                                                                                                 |
| `src/I18n`       | 現在の言語、メッセージ（`MessagesEn`・`MessagesJa`）、`t()`                                                                                                                                               |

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
  Stage1View ..> Progress
  Stage2View ..> Progress
  Stage3View ..> Progress
  SummaryView ..> Progress
  Translate ..> Locale
  Stage4View ..> Plan
  Stage4View ..> Missions
  Stage4View ..> ManyLabs1Json
  Stage4View ..> Stage4Effects
  Stage4View ..> Progress
  Plan ..> VenueArms
  Plan ..> Sampling
  VenueArms ..> Targets
  Missions ..> Plan
  SummaryView ..> Missions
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

## シーケンス：ステージ 4（実験計画の工房）

```mermaid
sequenceDiagram
  actor User
  participant View as Stage4View
  participant Plan as Stage4/Plan
  participant Mission as Stage4/Missions
  participant Store as Progress
  User->>View: タブ（自由／M1／M2／M3）と、枠ごとのカードを選ぶ
  User->>View: 「実行」（または「同じ計画でもう一度」）
  View->>Plan: runPlan(dataset, plan, nextSeed++)
  Plan-->>View: 推計、会場、各群の人数、5 項の内訳
  View->>Store: 表示中の結果、計画ごとの履歴、試した計画、最後の結果
  alt 自由モード
    View-->>User: 結果、過去の結果の点グラフ、5 項の滝グラフ
  else ミッション
    View-->>User: 結果と点グラフのみ
    User->>View: 「この結果で判定する」
    View->>Mission: judgeMission(mission, run)
    View->>Store: クリアしたミッション
    View-->>User: 判定、その後に滝グラフ
  end
```

1 回の実行の計算（すべて `src/Stage4/Plan.ts`。単位はポイントまたは 9 段階の尺度）：

- 「全会場」の値は、会場ごとの平均（または会場の中での差）を、選んだ対象の有効人数で重み付けした平均。
- `trueEffect` ＝ 全会場・全員・C1。`targetShift` ＝（全会場・選んだ対象・C1）− trueEffect。`venueShift` ＝（使った会場・対象・C1）−（全会場・対象・C1）。`comparisonBias` ＝（使った会場・対象・選んだ比較相手・その会場の全員）−（使った会場・対象・C1）。`chance` ＝ 推計 −（使った会場・対象・選んだ比較相手・その会場の全員）。
- 5 項は順に打ち消し合うので、和は推計と必ず一致する（`Stage4.test.ts` で全カードの組み合わせを確認）。
- 会場は、その対象で両方の群がいる会場から一様に選ぶ（C2：米国／米国外、C3：オンライン／対面）。人は会場ごと・群ごとに 20 人を非復元抽出し、足りなければ全員を使う。
- 会場ごとの群の一覧は（効果, 対象）ごとにメモ化し、実行のたびに 6,344 行を走査しない。

## 多言語化

UI 文言は `src/I18n/MessagesEn.ts`（原文）と `MessagesJa.ts`（全キーを持つことを型で保証）にあります。内容データは `LocalizedText`（`{ en, ja }`）と `localize()` を使います。選択した言語は localStorage に保存されます。言語を足すには、`LOCALES` の拡張、カタログの追加、各 `LocalizedText` への値の追加を行います。
