# 内容の差し替え方

[English](CustomizingContent.md)

## クイズの事例の編集（`src/Data/Cases.ts`）

`cases` の各要素が、ステージ 1 の 1 事例です。

| フィールド              | 内容                                                                                                            |
| ----------------------- | --------------------------------------------------------------------------------------------------------------- |
| `id`                    | 一意な ID（「ほかの参加者」の事前定義の予想のキーにも使われる）                                                 |
| `title`                 | プレイヤーへの問いかけ形式の題（例：「広告の見出しを長くしたら、もうかる？」）。`{ en, ja }` 形式               |
| `context`               | 状況説明（誰が何を試したか）。結果は書かない。`{ en, ja }` 形式                                                 |
| `scene`                 | A・B に描く図（`adHeadline`・`adColor`・`resultCount`・`newTab`・`appBanner`。部品は `src/Components/Scenes/`） |
| `nameA` / `nameB`       | 案の短い名前（図と回答ボタンに出る）。`{ en, ja }` 形式                                                         |
| `variantA` / `variantB` | 各案の一文説明。`{ en, ja }` 形式                                                                               |
| `metric`                | 比べたもの。「{metric}で勝ったのはどっち？」に収まる名詞で書く。`{ en, ja }` 形式                               |
| `winner`                | `"A"` / `"B"` / `"none"`                                                                                        |
| `effectPct`             | A に対する B の変化（%）。スライダー範囲は ±20                                                                  |
| `story`                 | 答え合わせで出す解説文。`{ en, ja }` 形式                                                                       |
| `source`                | 公表された結果の出典（必須）                                                                                    |

1. 該当要素を編集する、または同じ形の要素を追加・削除する。
2. `winner` と `effectPct` を整合させる（`"none"` なら `effectPct` は 0 付近）。
3. 新しい種類の図が必要なら、`src/Components/Scenes/` に部品を追加し、`src/Types.ts` の `CaseScene` にキーを足して、`src/Components/VariantDiagram.vue` に登録する。
4. `pnpm dev` で表示を確認し、`pnpm test` を実行する。

書き方のコツ：ふだんの言葉で書く、案の説明より先に状況を書く、「指標」「コンバージョン」などの専門用語は避ける。

**ルール：** 事例はすべて、公表された実際の実験にしてください。`winner`・`effectPct`・`story` の事実は出典に合わせ、出典を `source` に書きます。架空の事例や数値は作らないでください。出典に正確な数値がない場合は、`story` でそう説明します。

## その他の差し替えポイント

- ツール名：`src/Config.ts`、UI 文言すべて：`src/I18n/Messages*.ts`
- 「ほかの参加者」の事前定義の予想（事例 ID ごとに 30 人分）：`src/Data/CrowdPresets.ts`
- ステージ 2 の UI デザイン案：`src/Data/DesignPairs.ts`（描画は `src/Components/DesignMock.vue`）
- 会場集計：`CrowdProvider`（`src/Crowd/CrowdProvider.ts`）を実装し、`src/Crowd/CrowdFactory.ts` で切り替える

## ステージ 3 の事例の編集（`src/Data/RealCases.ts`）

`realCases` の要素 1 つが、ステージ 3 の事例 1 つです。実際に記録が残っている判断を、名前を伏せてプレイします。ステージはこのデータだけで動くので、事例を足すときにコードの変更はいりません。

| フィールド       | 意味                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------- |
| `id`             | 一意の ID（進捗の保存キー）。実名を推測させない名前にする                                   |
| `difficulty`     | 1〜3。☆ で表示                                                                              |
| `disguisedName`  | プレイ中に出す伏せ名（`{ en, ja }`）                                                        |
| `realName`       | 実名。種明かしでのみ表示                                                                    |
| `era`            | 時代と場所（例：「1930年代・アメリカ大統領選挙」）                                          |
| `memo`           | 一見もっともらしい意思決定メモ                                                              |
| `decisionPrompt` | プレイヤーへの問い（例：「あなたは編集長です。この予測を掲載しますか？」）                  |
| `questions`      | ちょうど 6 枚の質問カード（下表）                                                           |
| `tickets`        | 開けられるカードの枚数（3）                                                                 |
| `options`        | ちょうど 3 つの判断。`label` と、判断後に出す `feedback` を持つ                             |
| `outcome`        | 実際に起きたこと                                                                            |
| `hindsightFacts` | 判断時点では知り得なかった事実。`text` とページ単位の `source`（出典は種明かしで表示）      |
| `maskedNames`    | プレイ中の置き換え表記（`masked`、例：「現職A」）と実際の名前（`real`）。種明かしで一覧表示 |
| `sources`        | 出典の一覧                                                                                  |

質問カード（`CaseQuestion`）：

| フィールド         | 意味                                                                                                              |
| ------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `label`            | カードに書く質問                                                                                                  |
| `availability`     | `"decision-time"`（判断時点で手に入った事実）か `"no-record"`（グレー表示＋「分からないこと自体が手がかりです」） |
| `answer`           | 開けたときに出す回答。`"no-record"` には推測で中身を足さない                                                      |
| `isKey`            | 鍵になる質問。まとめに「鍵の質問を何枚開けたか」を出す                                                            |
| `relatedQuestions` | **主に**関係するチェック（`comparison`・`target`・`metric`・`trials`）。種明かしでのみ表示                        |
| `revealNote`       | 種明かしで添える解説（任意。鍵でないカードに使う）                                                                |
| `source`           | 回答の出典（任意）                                                                                                |

**ルール：**

- 出典にある事実だけを使い、事実や数値を創作しないこと。
- 種明かしより前に出る文（`disguisedName`・`era`・`memo`・`decisionPrompt`・カードの質問と回答・`options`・`outcome`・後から分かったことの `text`・`maskedNames.masked`）に、実名や、実名を推測できる固有名詞（人名・社名・誌名・論文の著者名）を入れないこと。置き換えた表記は `maskedNames` に載せる。
- その事例のネタバレ語を `src/Logic/Stage3.test.ts` の `spoilers` に追加すること。種明かし前の文に含まれていたり、登録がなかったりすると `pnpm test` が失敗します。

正誤の採点はしません。結果画面と種明かしで、判断と実際の結果の関係を示すだけです。

## ステージ 4 の説明とミッションの編集

ステージ 4 には手書きの効果量はありません。画面の数値はすべて `src/Data/ManyLabs1.json` から計算します（作り方は README を参照）。

- **効果の説明**：`src/Data/Stage4Effects.ts`。効果 ID ごとに 1 項目。`name`（カードの名前）、`scene`（商売の場面）、`summary`（参加者が見たものの 2〜3 文の要約）、`treatment`／`comparison`（群の名前）、`outcome`（測るもの）、`source`（元の研究）。
- **ミッション**：`src/Stage4/Missions.ts` の `MISSIONS`（M1 の効果と許容幅 T、M2 の効果と条件、M3 の上司の計画・シード・上限 B）。変えたら `node Scripts/AnalyzeManyLabs1.mjs` を実行し直し、`Docs/ManyLabs1Analysis.ja.md` の 8 章（計画ごとの成功率）を確認してください。
- **効果のコーディング**：どちらの条件を施策とするか、結果をどう数値にするかは `Scripts/PreprocessManyLabs1.mjs` で決めています。各コードの意味は分析レポートの 2 章にあります。

**ルール：**

- 効果量などの結果を文章に書かないこと。画面に出す数値は、データから計算したものだけにする。
- 元の研究の質問文は全文を訳さず、要約にとどめる。
- 元の研究の出典は、Klein et al. (2014) の参考文献の一覧にあるものだけを書く。
- 変数の意味やコーディングが不確かなときは、コードブックと元の回答を確かめてから使う。推測で決めない。
