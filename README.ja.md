# Psy4Industry

[English (README.md)](README.md)

Psy4Industry は、社会人向けリカレント教育ツールのブラウザ版プロトタイプです。「売れそう」「使いやすいはず」という判断を、安く速く確かめる習慣をつける半日ワークショップの一部を、10〜15 分で体験できます。

> **これはプロトタイプです。「ほかの参加者」の数字はすべてシミュレーションです。** クイズとステージ 3 の事例はすべて公表された実際の記録で、画面に出典を表示しています。

- ステージ 1：予想クイズ「どっちが勝った？」（あなた vs. シミュレーションの参加者 30 人）
- ステージ 2：デザインの好みテスト（選択盲の体験：言うこととすることは違う）
- ステージ 3：質問して判断する。過去に実際にあった判断のメモを名前を伏せて読み、3 枚の質問券で書かれていないことを聞き出してから判断し、実際の結果と実名を確かめます。種明かしで、各質問と 4 つのチェック（何と比べた？／誰で試した？／何を測った？／何回試した？）の関係を示します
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

## GitHub Pages への公開

ルーティングはハッシュ方式（`/#/stage1`）なので、リダイレクト設定は不要です。`base` は環境変数 `VITE_BASE`（未指定は `./`）で決まります。ローカルで指定するときは `.env.example` を `.env` にコピーしてください。

1. リポジトリの **Settings → Pages → Build and deployment → Source** を **GitHub Actions** にする。
2. `main` に push する。[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) がテスト、`VITE_BASE=/PsyForIndustry/` でのビルド、公開を行う。
3. 公開 URL：`https://konbraphat51.github.io/PsyForIndustry/`

リポジトリ名を変える場合は、ワークフローの `VITE_BASE` も変更してください。手動ビルドは `$env:VITE_BASE = "/PsyForIndustry/"; pnpm build` のあと `dist/` を公開します。

## ドキュメント

- [アーキテクチャ（クラス図・シーケンス図）](Docs/Architecture.ja.md)
- [内容の差し替え方：クイズの事例・ステージ 3 の事例・デザイン案](Docs/CustomizingContent.ja.md)
