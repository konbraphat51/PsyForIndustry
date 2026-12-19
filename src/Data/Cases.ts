// The Stage 1 cases. Only the Bing case is real (verified: true); all others are fictional demo data.
import type { Case } from '../Types';

/** The five cases of the prediction game. */
export const cases: Case[] = [
  {
    id: 'bing-headline',
    title: { en: 'Making a search ad headline longer', ja: '検索広告の見出しを長くする' },
    variantA: { en: 'Keep the ad title line as it is (as before).', ja: '広告のタイトル行はそのまま（従来どおり）。' },
    variantB: { en: 'Join the first line of the body text to the title line to make it longer.', ja: '広告のタイトル行に、本文 1 行目を結合して長くする。' },
    metric: { en: 'ad revenue', ja: '広告収益' },
    winner: 'B',
    effectPct: 12,
    story: {
      en: 'In 2012, a Bing employee proposed this change. It was one of hundreds of ideas, had low priority, and sat untouched for more than six months. An engineer implemented it in a few days and A/B tested it: revenue rose 12%, which at the time amounted to over $100 million a year in the US alone. Key user-experience metrics did not get noticeably worse.',
      ja: '2012 年、Bing の社員が出したこの案は、数百ある案の一つとして優先度が低く、半年以上放置されていました。エンジニアが数日で実装して A/B テストしたところ、収益が 12% 増え、当時の米国だけで年 1 億ドル超に相当しました。主要なユーザー体験の指標は大きく悪化しませんでした。',
    },
    source:
      'Kohavi & Thomke (2017) "The Surprising Power of Online Experiments", Harvard Business Review／Kohavi, Tang & Xu (2020) Trustworthy Online Controlled Experiments, Ch.1',
    verified: true,
  },
  {
    id: 'dummy-button-color',
    title: { en: 'Making the purchase button stand out', ja: '購入ボタンの色を目立たせる' },
    variantA: { en: 'The purchase button is a calm green (current design).', ja: '購入ボタンは落ち着いた緑色（現行デザイン）。' },
    variantB: { en: 'Change the purchase button to an eye-catching red.', ja: '購入ボタンを目立つ赤色に変更する。' },
    metric: { en: 'purchase completion rate', ja: '購入完了率' },
    winner: 'A',
    effectPct: -6,
    story: {
      en: 'It is tempting to think that "standing out gets it pressed", but in a trial at the fictional "Minato Books", the red button lowered the purchase completion rate by 6%. The interpretation was that red looked like a warning and made more people hesitate (fictional demo data).',
      ja: '「目立たせれば押される」と考えがちですが、架空の「ミナト書店」の試験では、赤いボタンの方が購入完了率が 6% 下がりました。赤色が「警告」に見えて、ためらう人が増えたと解釈されました（デモ用の架空データです）。',
    },
    source: null,
    verified: false,
  },
  {
    id: 'dummy-email-emoji',
    title: { en: 'Putting an emoji in the email subject', ja: 'メール件名に絵文字を入れる' },
    variantA: { en: 'The subject is text only.', ja: '件名は文字のみ。' },
    variantB: { en: 'Put an emoji at the start of the subject.', ja: '件名の先頭に絵文字を付ける。' },
    metric: { en: 'email open rate', ja: 'メール開封率' },
    winner: 'none',
    effectPct: 0,
    story: {
      en: 'In a trial at the fictional "Northern Electric", no difference in open rate was seen (a gap of under 0.1 points). Learning that "we tried it and it does nothing" is itself valuable, because you can stop spending effort on a useless measure (fictional demo data).',
      ja: '架空の「ノーザン電機」の試験では、開封率に差は見られませんでした（0.1 ポイント未満の違い）。「やってみたが効果なし」と分かること自体が、無駄な施策を続けずに済む価値になります（デモ用の架空データです）。',
    },
    source: null,
    verified: false,
  },
  {
    id: 'dummy-form-fields',
    title: { en: 'Number of fields in a sign-up form', ja: '申込フォームの項目数' },
    variantA: { en: 'The sign-up form has the bare minimum of 5 fields.', ja: '申込フォームは必要最小限の 5 項目。' },
    variantB: { en: 'Add 4 fields such as "purpose of use" to the sign-up form, for 9 in total.', ja: '申込フォームに「ご利用目的」など 4 項目を追加し、計 9 項目にする。' },
    metric: { en: 'number of completed applications', ja: '申込完了数' },
    winner: 'B',
    effectPct: 7,
    story: {
      en: 'The conventional wisdom is "the fewer fields the better", but in a trial at the fictional "Sunrise Insurance", adding questions raised completions by 7%. The interpretation was that it conveyed "they check carefully", which built trust (fictional demo data).',
      ja: '「項目は少ないほど良い」が定説ですが、架空の「サンライズ保険」の試験では、質問を足した方が完了数が 7% 増えました。「丁寧に確認してくれる」という信頼感につながったと解釈されました（デモ用の架空データです）。',
    },
    source: null,
    verified: false,
  },
  {
    id: 'dummy-popup',
    title: { en: 'A pop-up that asks visitors to register', ja: '会員登録を促すポップアップ' },
    variantA: { en: 'No pop-up.', ja: 'ポップアップなし。' },
    variantB: { en: 'After 10 seconds of browsing, show a "5% off if you register" pop-up.', ja: '閲覧 10 秒後に「会員登録で 5% 割引」のポップアップを出す。' },
    metric: { en: 'purchase amount per visitor', ja: '1 人あたり購入額' },
    winner: 'A',
    effectPct: -8,
    story: {
      en: 'In a trial at the fictional "Aoba Foods", showing the pop-up lowered the purchase amount per visitor by 8%. Registrations went up, but more people left because their browsing was interrupted (fictional demo data).',
      ja: '架空の「アオバ食品」の試験では、ポップアップを出した方が 1 人あたり購入額が 8% 下がりました。登録数は増えても、閲覧を邪魔されて離脱する人が増えたためです（デモ用の架空データです）。',
    },
    source: null,
    verified: false,
  },
];
