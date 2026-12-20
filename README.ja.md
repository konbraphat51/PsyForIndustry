# Psy4Industry

[English (README.md)](README.md)

Psy4Industry は、社会人向けリカレント教育ツールのブラウザ版プロトタイプです。「売れそう」「使いやすいはず」という判断を、安く速く確かめる習慣をつける半日ワークショップの一部を、20〜25 分で体験できます。

> **これはプロトタイプです。「ほかの参加者」の数字はすべてシミュレーションです。** クイズとステージ 3 の事例はすべて公表された実際の記録で、画面に出典を表示しています。ステージ 4 は実際の実験データ（Many Labs 1）で動きます。

- ステージ 1：予想クイズ「どっちが勝った？」（あなた vs. シミュレーションの参加者 30 人）
- ステージ 2：デザインの好みテスト（選択盲の体験：言うこととすることは違う）
- ステージ 3：質問して判断する。過去に実際にあった判断のメモを名前を伏せて読み、3 枚の質問券で書かれていないことを聞き出してから判断し、実際の結果と実名を確かめます。種明かしで、各質問と 4 つのチェック（何と比べた？／誰で試した？／何を測った？／何回試した？）の関係を示します
- ステージ 4：実験計画の工房（実データ）。何を試すか・誰と比べるか・何人で試すかを選び、Many Labs 1 のデータ（36 会場・6,344 人）で試します。結果は「本当の効果」（全会場・全員）と並べて表示し、ずれのいちばん大きい原因を示します。内訳は、必ず足し算で一致する 5 つの項（全体の本当の効果 ＋ 対象を絞った分の違い ＋ 会場による違い ＋ 比較相手の作り方による偏り ＋ 偶然）に分けて表示します。3 つの段階的なチャレンジ（本当の効果を当てる／誤った比べ方で逆の結論を出す／上司の計画を選択 1 つで直す）と自由モードがあります
- まとめ：結果、印刷用チェックリスト、JSON ダウンロード、リセット

UI は既定で英語で、ヘッダーから日本語に切り替えられます。サーバー、ログイン、外部通信はなく、結果はブラウザの localStorage にのみ保存されます。

技術：Vite + Vue 3 + TypeScript、vue-router（ハッシュモード）、Vitest。UI・状態管理ライブラリは使っていません。

## セットアップ（`git clone` から）

必要なもの：Node.js 20 以上と [pnpm](https://pnpm.io/)。

```powershell
git clone https://github.com/konbraphat51/PsyForIndustry.git
cd PsyForIndustry
pnpm install
pnpm dev        # http://localhost:5173
```

## 2 回目以降の起動

```powershell
cd PsyForIndustry
pnpm dev
```

`package.json` や `pnpm-lock.yaml` が変わったときだけ、もう一度 `pnpm install` を実行してください。

## 主なコマンド

| コマンド            | 内容                                   |
| ------------------- | -------------------------------------- |
| `pnpm dev`          | 開発サーバーを起動                     |
| `pnpm test`         | 単体テスト（Vitest）を実行             |
| `pnpm build`        | 型チェックして `dist/` にビルド        |
| `pnpm preview`      | ビルド結果をローカルで確認             |
| `pnpm format`       | Prettier で全体を整形                  |
| `pnpm format:check` | 整形の確認のみ（ファイルは変更しない） |

Git Bash で `pnpm test` が「failed to find the current suite」で失敗する場合は、PowerShell で実行してください。

## ステージ 4 のデータ（Many Labs 1）

前処理済みのデータ `src/Data/ManyLabs1.json` を同梱しているので、動かすだけなら追加の作業は不要です。元のファイルから作り直す手順：

1. Many Labs 1 の OSF ストレージのアーカイブ（プロジェクトページ：https://osf.io/ydpbf/ 、ここで使ったのは `pqf9r-osfstorage-archive.zip`）をダウンロードし、`data/raw/manylabs1/` に置きます。`data/raw/` は git の管理外で、元のファイルはリポジトリに入れません。
2. アーカイブと、その中の `Datasets.zip` を展開してから、スクリプトを実行します（分析スクリプトは TypeScript のロジックを直接読み込むため Node.js 22.18 以上が必要）：

```powershell
Expand-Archive data/raw/manylabs1/pqf9r-osfstorage-archive.zip data/raw/manylabs1/extracted
Expand-Archive data/raw/manylabs1/extracted/Datasets.zip data/raw/manylabs1/extracted
node Scripts/PreprocessManyLabs1.mjs   # src/Data/ManyLabs1.json を出力
node Scripts/AnalyzeManyLabs1.mjs      # Docs/ManyLabs1Analysis.md と .ja.md を出力
```

前処理では、使う 6 つの効果（埋没費用、回答選択肢の刻み方、発言者の影響、互恵性の規範、許す／禁止、利益と損失のフレーミング）と共通の列（会場、米国かどうか、オンラインかどうか、性別、年齢）だけを残し、整数コードに変えて、対応表も同じ JSON に入れます。分析レポートでは、全体の効果を論文と照合し（6 つの検定統計量はすべて一致）、ミッションの数値（M1 の許容幅 T、M2 の条件、M3 の上限 B）の決め方を説明しています。数値は `src/Stage4/Missions.ts` にあります。データやミッションを変えたら、分析スクリプトを実行し直してください。

**出典とライセンス**：データ：Klein, R. A., et al. (2014). Investigating variation in replicability: A "Many Labs" replication project. _Social Psychology_, 45(3), 142–152。データ論文：Klein, R. A., et al. (2014). Data from Investigating Variation in Replicability. _Journal of Open Psychology Data_, 2(1), e4。データは CC0 で公開されています。参加者は大学の実験参加者やオンラインの協力者で、企業の顧客ではありません。ステージ 4 の「商売の場面」は、各実験を実務に当てはめた本教材の解釈です。

## GitHub Pages への公開

ルーティングはハッシュ方式（`/#/stage1`）なので、リダイレクト設定は不要です。`base` は環境変数 `VITE_BASE`（未指定は `./`）で決まります。ローカルで指定するときは `.env.example` を `.env` にコピーしてください。

1. リポジトリの **Settings → Pages → Build and deployment → Source** を **GitHub Actions** にする。
2. `main` に push する。[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) がテスト、`VITE_BASE=/PsyForIndustry/` でのビルド、公開を行う。
3. 公開 URL：`https://konbraphat51.github.io/PsyForIndustry/`

リポジトリ名を変える場合は、ワークフローの `VITE_BASE` も変更してください。手動ビルドは `$env:VITE_BASE = "/PsyForIndustry/"; pnpm build` のあと `dist/` を公開します。

## ドキュメント

- [アーキテクチャ（クラス図・シーケンス図）](Docs/Architecture.ja.md)
- [内容の差し替え方：クイズの事例・ステージ 3 の事例・ステージ 4 の説明とミッション・デザイン案](Docs/CustomizingContent.ja.md)
- [ステージ 4 のための Many Labs 1 事前分析（自動生成）](Docs/ManyLabs1Analysis.ja.md)
