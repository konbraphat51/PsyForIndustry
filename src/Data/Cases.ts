import type { Case } from '../Types';

// Only the Bing case is real (verified: true). All others are fictional demo data.
export const cases: Case[] = [
  {
    id: 'bing-headline',
    title: '検索広告の見出しを長くする',
    variantA: '広告のタイトル行はそのまま（従来どおり）。',
    variantB: '広告のタイトル行に、本文 1 行目を結合して長くする。',
    metric: '広告収益',
    winner: 'B',
    effectPct: 12,
    story:
      '2012 年、Bing の社員が出したこの案は、数百ある案の一つとして優先度が低く、半年以上放置されていました。エンジニアが数日で実装して A/B テストしたところ、収益が 12% 増え、当時の米国だけで年 1 億ドル超に相当しました。主要なユーザー体験の指標は大きく悪化しませんでした。',
    source:
      'Kohavi & Thomke (2017) "The Surprising Power of Online Experiments", Harvard Business Review／Kohavi, Tang & Xu (2020) Trustworthy Online Controlled Experiments, Ch.1',
    verified: true,
  },
  {
    id: 'dummy-button-color',
    title: '購入ボタンの色を目立たせる',
    variantA: '購入ボタンは落ち着いた緑色（現行デザイン）。',
    variantB: '購入ボタンを目立つ赤色に変更する。',
    metric: '購入完了率',
    winner: 'A',
    effectPct: -6,
    story:
      '「目立たせれば押される」と考えがちですが、架空の「ミナト書店」の試験では、赤いボタンの方が購入完了率が 6% 下がりました。赤色が「警告」に見えて、ためらう人が増えたと解釈されました（デモ用の架空データです）。',
    source: null,
    verified: false,
  },
  {
    id: 'dummy-email-emoji',
    title: 'メール件名に絵文字を入れる',
    variantA: '件名は文字のみ。',
    variantB: '件名の先頭に絵文字を付ける。',
    metric: 'メール開封率',
    winner: 'none',
    effectPct: 0,
    story:
      '架空の「ノーザン電機」の試験では、開封率に差は見られませんでした（0.1 ポイント未満の違い）。「やってみたが効果なし」と分かること自体が、無駄な施策を続けずに済む価値になります（デモ用の架空データです）。',
    source: null,
    verified: false,
  },
  {
    id: 'dummy-form-fields',
    title: '申込フォームの項目数',
    variantA: '申込フォームは必要最小限の 5 項目。',
    variantB: '申込フォームに「ご利用目的」など 4 項目を追加し、計 9 項目にする。',
    metric: '申込完了数',
    winner: 'B',
    effectPct: 7,
    story:
      '「項目は少ないほど良い」が定説ですが、架空の「サンライズ保険」の試験では、質問を足した方が完了数が 7% 増えました。「丁寧に確認してくれる」という信頼感につながったと解釈されました（デモ用の架空データです）。',
    source: null,
    verified: false,
  },
  {
    id: 'dummy-popup',
    title: '会員登録を促すポップアップ',
    variantA: 'ポップアップなし。',
    variantB: '閲覧 10 秒後に「会員登録で 5% 割引」のポップアップを出す。',
    metric: '1 人あたり購入額',
    winner: 'A',
    effectPct: -8,
    story:
      '架空の「アオバ食品」の試験では、ポップアップを出した方が 1 人あたり購入額が 8% 下がりました。登録数は増えても、閲覧を邪魔されて離脱する人が増えたためです（デモ用の架空データです）。',
    source: null,
    verified: false,
  },
];
