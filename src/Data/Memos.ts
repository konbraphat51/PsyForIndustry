// The Stage 3 decision memos with their planted bugs (each bug = sentence(s) + the question left unanswered).
import type { Memo } from '../Types';

/** The two memos of the debugging exercise. */
export const memos: Memo[] = [
  {
    id: 'memo-chat',
    title: { en: 'Rolling out AI chat support company-wide', ja: 'AI チャットサポートの全社展開' },
    level: '☆',
    sentences: [
      { id: 'S1', text: { en: 'In April we introduced AI chat support to our inquiry desk.', ja: '当社は 4 月に問い合わせ窓口へ AI チャットサポートを導入した。' } },
      { id: 'S2', text: { en: 'The inquiry resolution rate in April improved by 15% over the previous month.', ja: '4 月の問い合わせ解決率は前月比で 15% 向上した。' } },
      { id: 'S3', text: { en: 'In the same month of April, we also published a complete revision of the FAQ pages.', ja: '同じ 4 月には FAQ ページの全面改訂も公開している。' } },
      { id: 'S4', text: { en: 'Before the launch we had 10 employees of the development department try it, and all of them answered "easy to use".', ja: '導入前に開発部の社員 10 名に試用してもらったところ、全員が「使いやすい」と回答した。' } },
      { id: 'S5', text: { en: 'From the above, the effect of AI chat support is clear, and from next month we will roll it out to the inquiry desks of all products.', ja: '以上から、AI チャットサポートの効果は明らかであり、来月から全製品の窓口に展開する。' } },
    ],
    bugs: [
      {
        id: 'chat-compare',
        sentenceIds: ['S2', 'S3'],
        question: 'comparison',
        explanation: {
          en: 'The FAQ pages were also revised in the same period, so we cannot tell whether the better resolution rate comes from AI chat or from the FAQ. The change of fiscal year may also have changed the kinds of inquiries. (Tagging either S2 or S3 counts as correct.)',
          ja: '同じ時期に FAQ ページの改訂も行われており、解決率の向上が AI チャットの効果か FAQ の効果か切り分けられません。年度の切り替わりで問い合わせの種類が変わった可能性もあります。（S2 と S3 のどちらに付けても正解）',
        },
      },
      {
        id: 'chat-target',
        sentenceIds: ['S4'],
        question: 'target',
        explanation: {
          en: 'Development staff know the product well and do not represent customers. It has to be tried with real customers.',
          ja: '開発部の社員は製品に詳しく、顧客を代表しません。本当の顧客で試す必要があります。',
        },
      },
      {
        id: 'chat-metric',
        sentenceIds: ['S4'],
        question: 'metric',
        explanation: {
          en: '"Easy to use" is self-reported (words). It does not measure whether inquiries were actually resolved (behaviour).',
          ja: '「使いやすい」は自己報告（言葉）です。実際に問い合わせが解決できたか（行動）を測っていません。',
        },
      },
      {
        id: 'chat-count',
        sentenceIds: ['S2'],
        question: 'trials',
        explanation: {
          en: 'It is a single month-over-month comparison. It cannot rule out month-to-month variation or coincidence.',
          ja: '1 か月に 1 回の前月比較だけです。月ごとのばらつきや偶然の可能性を排除できません。',
        },
      },
    ],
    note: {
      en: 'S1 is a statement of fact and S5 is the conclusion, so the sentences themselves have no problem. However, S5 inherits all the problems above, so "the effect is clear" does not hold.',
      ja: 'S1 は事実の記述、S5 は結論文なので、文自体には問題がありません。ただし S5 は上記の問題をすべて引き継いでおり、「効果は明らか」とは言えません。',
    },
  },
  {
    id: 'memo-package',
    title: { en: 'Adopting the new package design', ja: '新パッケージデザインの採用' },
    level: '☆☆',
    sentences: [
      { id: 'T1', text: { en: 'We compared design A and design B for the new product\'s package.', ja: '新商品のパッケージについて、A 案と B 案を比較した。' } },
      { id: 'T2', text: { en: 'We showed both designs to 50 visitors at an industry trade-show booth, and 62% said "I would rather have design B".', ja: '業界展示会のブースで来場者 50 名に両案を見せたところ、62% が「B 案の方が欲しい」と答えた。' } },
      { id: 'T3', text: { en: 'In addition, we trial-sold design B for one week at one directly operated store.', ja: 'さらに、直営店 1 店舗で 1 週間、B 案を試験販売した。' } },
      { id: 'T4', text: { en: 'Design B was placed on a shelf at eye level next to our best sellers, while design A stayed on the lower shelf as before.', ja: 'B 案は売れ筋商品と同じ目線の高さの棚に、A 案は従来どおり下段に置いた。' } },
      { id: 'T5', text: { en: 'In the trial week, design B sold more than design A.', ja: '試験販売の週は B 案の販売数が A 案を上回った。' } },
      { id: 'T6', text: { en: 'Therefore we formally adopt design B.', ja: 'したがって B 案を正式採用する。' } },
    ],
    bugs: [
      {
        id: 'pkg-target',
        sentenceIds: ['T2'],
        question: 'target',
        explanation: {
          en: 'Trade-show visitors are industry insiders, not ordinary shoppers.',
          ja: '展示会の来場者は業界関係者で、一般の購買者ではありません。',
        },
      },
      {
        id: 'pkg-metric',
        sentenceIds: ['T2'],
        question: 'metric',
        explanation: {
          en: '"I would rather have it" is words, not purchasing behaviour.',
          ja: '「欲しい」は言葉であって、購買行動ではありません。',
        },
      },
      {
        id: 'pkg-compare',
        sentenceIds: ['T4'],
        question: 'comparison',
        explanation: {
          en: 'The shelf positions differ, so we cannot tell whether the sales gap comes from the design or from the shelf position.',
          ja: '棚の位置がそろっておらず、売れた差がデザインの効果か棚の位置の効果か区別できません。',
        },
      },
      {
        id: 'pkg-count',
        sentenceIds: ['T3'],
        question: 'trials',
        explanation: {
          en: 'It was done only once, at one store for one week. Coincidence cannot be ruled out.',
          ja: '1 店舗・1 週間の 1 回だけです。偶然の可能性を排除できません。',
        },
      },
    ],
    note: {
      en: 'T1, T5 and T6 have no problem in themselves. However, the conclusion in T6 inherits the problems above. Note also that T5 is a result under conditions where the shelf positions differed.',
      ja: 'T1・T5・T6 は文自体には問題がありません。ただし T6 の結論は、上記の問題を引き継いでいます。T5 も、棚の位置が違う条件での結果である点に注意が必要です。',
    },
  },
];
