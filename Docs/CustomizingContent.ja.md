# 内容の差し替え方

[English](CustomizingContent.md)

## ダミー事例の差し替え（`src/Data/Cases.ts`）

`cases` の各要素が、ステージ 1 の 1 事例です。

| フィールド              | 内容                                                                                                                 |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `id`                    | 一意な ID（「ほかの参加者」の事前定義の予想のキーにも使われる）                                                      |
| `title`                 | プレイヤーへの問いかけ形式の題（例：「広告の見出しを長くしたら、もうかる？」）。`{ en, ja }` 形式                    |
| `context`               | 状況説明（誰が何を試したか）。結果は書かない。`{ en, ja }` 形式                                                      |
| `scene`                 | A・B に描く図（`adHeadline`・`buttonColor`・`emailSubject`・`formFields`・`popup`。部品は `src/Components/Scenes/`） |
| `nameA` / `nameB`       | 案の短い名前（図と回答ボタンに出る）。`{ en, ja }` 形式                                                              |
| `variantA` / `variantB` | 各案の一文説明。`{ en, ja }` 形式                                                                                    |
| `metric`                | 比べたもの。「{metric}で勝ったのはどっち？」に収まる名詞で書く。`{ en, ja }` 形式                                    |
| `winner`                | `"A"` / `"B"` / `"none"`                                                                                             |
| `effectPct`             | A に対する B の変化（%）。スライダー範囲は ±20                                                                       |
| `story`                 | 答え合わせで出す解説文。`{ en, ja }` 形式                                                                            |
| `source`                | 出典文字列。ダミーは `null`                                                                                          |
| `verified`              | 実在の事例なら `true`。`false` だと「デモ用の架空の例」バッジが出る                                                  |

1. 該当要素を編集する、または同じ形の要素を追加・削除する。
2. `winner` と `effectPct` を整合させる（`"none"` なら `effectPct` は 0 付近）。
3. 新しい種類の図が必要なら、`src/Components/Scenes/` に部品を追加し、`src/Types.ts` の `CaseScene` にキーを足して、`src/Components/VariantDiagram.vue` に登録する。
4. `pnpm dev` で表示を確認し、`pnpm test` を実行する。

書き方のコツ：ふだんの言葉で書く、案の説明より先に状況を書く、「指標」「コンバージョン」などの専門用語は避ける。

**注意：** 実在の事例を追加する場合は、必ず出典を `source` に記載し、`verified: true` にしてください。実在の企業名を使った架空の結果は作らないでください。

## その他の差し替えポイント

- ツール名：`src/Config.ts`、UI 文言すべて：`src/I18n/Messages*.ts`
- 「ほかの参加者」の事前定義の予想（事例 ID ごとに 30 人分）：`src/Data/CrowdPresets.ts`
- 社内メモ（文・弱点の正解・解説）：`src/Data/Memos.ts`
- ステージ 2 の UI デザイン案：`src/Data/DesignPairs.ts`（描画は `src/Components/DesignMock.vue`）
- 会場集計：`CrowdProvider`（`src/Crowd/CrowdProvider.ts`）を実装し、`src/Crowd/CrowdFactory.ts` で切り替える

## ステージ 3 の採点

- バグ 1 件ごとに「文＋問い」で判定します。メモ 1 の比較のバグは S2・S3 のどちらに付けても正解です。
- 文が合っていて問いが違う場合は半分の点です。
- 問題のない文に付けたタグは誤検出として減点されます。
- 正答率 ＝（発見数 ＋ 0.5 × 部分点）÷（バグ総数 ＋ 誤検出数）
