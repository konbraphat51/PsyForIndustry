# Psy4Industry（プロトタイプ）

社会人向けリカレント教育ツール「Psy4Industry」の、ブラウザで動くデモです。「売れそう」「使いやすいはず」という判断を、安く速く確かめる習慣を身につけるための半日ワークショップ教材の一部を体験できます。

> **これはプロトタイプです。会場の集計はすべてシミュレーションです。** ダミー事例は架空の会社・架空の数値です。

- ステージ 1：予想ゲーム「どっちが勝った？」
- ステージ 2：体験「言ったこと vs やったこと」
- ステージ 3：意思決定メモのデバッグ
- まとめ：結果、「4 つの問い」カード（印刷可）、JSON ダウンロード

技術：Vite + Vue 3 + TypeScript、vue-router（ハッシュモード）、Vitest。外部通信・CDN・外部フォントは使いません。結果はブラウザの localStorage にのみ保存されます。

## Windows での起動（PowerShell）

```powershell
npm install
npm run dev      # http://localhost:5173
npm test         # 単体テスト（Vitest）
npm run build    # 型チェック + 本番ビルド（dist/）
npm run preview  # ビルド結果の確認
```

Node.js 20 以上を想定しています。

## GitHub Pages への公開

ルーティングはハッシュ方式（`/#/stage1` など）なので、追加のリダイレクト設定は不要です。`base` は環境変数 `VITE_BASE` で指定します（未指定は `./`）。

### 方法 1：GitHub Actions（推奨）

`.github/workflows/deploy.yml` を用意してあります。

1. リポジトリの **Settings → Pages → Build and deployment → Source** を **GitHub Actions** にする。
2. `main` ブランチに push する。テスト・ビルド・公開が自動で走る。
3. 公開 URL：`https://konbraphat51.github.io/PsyForIndustry/`

リポジトリ名を変える場合は、`deploy.yml` の `VITE_BASE`（`/<リポジトリ名>/`）も変更してください。

### 方法 2：手動ビルド

```powershell
$env:VITE_BASE = "/PsyForIndustry/"
npm run build
```

`dist/` の中身を Pages の公開ブランチ等に配置します。

## ダミー事例の差し替え方（`src/data/cases.ts`）

`cases` 配列の各要素が 1 事例です。

| フィールド                                   | 内容                                                                                      |
| -------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `id`                                         | 一意な ID（群衆シミュレーションのシードにも使われる）                                     |
| `title` / `variantA` / `variantB` / `metric` | 画面に出る説明                                                                            |
| `winner`                                     | `"A"` / `"B"` / `"none"`                                                                  |
| `effectPct`                                  | A に対する B の変化（%）。スライダー範囲は ±20                                            |
| `story`                                      | 答え合わせで出す解説文                                                                    |
| `source`                                     | 出典文字列。ダミーは `null`                                                               |
| `verified`                                   | 実在の事例なら `true`、ダミーなら `false`（`false` だと「デモ用ダミー事例」バッジが出る） |

手順：

1. `cases.ts` の該当要素を編集する、または同じ形の要素を追加・削除する。
2. `winner` と `effectPct` を整合させる（`none` なら `effectPct` は 0 付近）。
3. `npm run dev` で表示を確認し、`npm test` を実行する。

**注意**：実在の事例を追加する場合は、必ず出典を `source` に記入し、`verified: true` にしてください。実在の企業名を使った架空の結果を作らないでください。

## その他の差し替えポイント

- ツール名・タグライン：`src/config.ts`
- 意思決定メモ（文・正解バグ・解説）：`src/data/memos.ts`
- ステージ 2 の UI デザイン案：`src/data/designPairs.ts`（描画は `src/components/DesignMock.vue`）
- 会場集計：`src/crowd/types.ts` の `CrowdProvider` を実装すれば、`src/crowd/index.ts` で `SimulatedCrowd` から差し替えられます。`SimulatedCrowd` はシード付き乱数で、毎回同じ値を返します。

## 採点の考え方（ステージ 3）

- バグ 1 件ごとに「文＋問い」で判定します。比較のバグは、シナリオ 1 では S2 と S3 のどちらに付けても正解です。
- 文は合っていて問いが違う場合は半分の点を与えます。
- 問題のない文に付けたタグは誤検出として減点されます。
- 正答率 ＝（発見数 ＋ 0.5 ×部分点）÷（バグ総数 ＋ 誤検出数）

## 非目標

サーバー、ログイン、実際の集計、事前診断（ステージ 0）、検証プランづくり（ステージ 4）、統計検定は含みません。
