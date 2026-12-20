// The Stage 3 decision memos with their planted bugs (each bug = sentence(s) + the question left unanswered).
import type { Memo } from '../Types';

/** The two memos of the "spot the weak points" exercise. */
export const memos: Memo[] = [
  {
    id: 'memo-chat',
    title: { en: 'Memo: Roll out AI chat support to every product?', ja: 'メモ：AI チャットサポートを全製品に広げる' },
    level: '☆',
    sentences: [
      { id: 'S1', text: { en: 'In April, we added AI chat support to our customer help desk.', ja: '4 月に、お客様の問い合わせ窓口へ AI チャットサポートを導入した。' } },
      { id: 'S2', text: { en: 'In April, the share of inquiries that got resolved was 15% higher than in March.', ja: '4 月は、問い合わせが解決した割合が 3 月より 15% 上がった。' } },
      { id: 'S3', text: { en: 'Also in April, we completely rewrote the FAQ pages.', ja: 'なお、同じ 4 月には「よくある質問」ページも全面的に作り直している。' } },
      { id: 'S4', text: { en: 'Before the launch, 10 people from our development team tried it, and all of them said it was "easy to use".', ja: '導入前に開発部の社員 10 人に試してもらったところ、全員が「使いやすい」と答えた。' } },
      { id: 'S5', text: { en: 'So AI chat support clearly works, and we will roll it out to the help desks of all products next month.', ja: 'よって AI チャットサポートの効果は明らかなので、来月から全製品の窓口に広げる。' } },
    ],
    bugs: [
      {
        id: 'chat-compare',
        sentenceIds: ['S2', 'S3'],
        question: 'comparison',
        explanation: {
          en: 'The FAQ pages changed in the same month, so we cannot tell whether AI chat or the new FAQ made the difference. April is also the start of the business year in Japan, so the kinds of inquiries may simply have changed. (Choosing either S2 or S3 counts as correct.)',
          ja: '同じ月に「よくある質問」も作り直しているので、解決率が上がったのが AI チャットのおかげなのか、FAQ のおかげなのか区別できません。4 月は年度の変わり目なので、問い合わせの中身自体が変わった可能性もあります。（S2・S3 のどちらを選んでも正解）',
        },
      },
      {
        id: 'chat-target',
        sentenceIds: ['S4'],
        question: 'target',
        explanation: {
          en: 'The development team knows the product inside out — they are nothing like ordinary customers. It needs to be tried with real customers.',
          ja: '開発部の社員は製品を知り尽くしていて、ふつうのお客さんとはまったく違います。本当のお客さんで試す必要があります。',
        },
      },
      {
        id: 'chat-metric',
        sentenceIds: ['S4'],
        question: 'metric',
        explanation: {
          en: '"Easy to use" is just what people said. It does not show whether their problems actually got solved.',
          ja: '「使いやすい」は本人の感想（言葉）にすぎません。実際に困りごとが解決したか（行動）は測っていません。',
        },
      },
      {
        id: 'chat-count',
        sentenceIds: ['S2'],
        question: 'trials',
        explanation: {
          en: 'This is just one month compared with the month before. Numbers go up and down every month anyway, so it could be luck.',
          ja: '「先月と比べて 1 回」だけです。数字は毎月ある程度上下するものなので、たまたまかもしれません。',
        },
      },
    ],
    note: {
      en: 'S1 just states a fact, and S5 is the conclusion, so these sentences are fine on their own. But S5 is built on all the weak points above, so "clearly works" is going too far.',
      ja: 'S1 は事実を書いているだけ、S5 は結論なので、文そのものに問題はありません。ただし S5 は上の弱点をすべて抱えたまま「効果は明らか」と言い切っており、言い過ぎです。',
    },
  },
  {
    id: 'memo-package',
    title: { en: 'Memo: Go with package design B?', ja: 'メモ：新商品のパッケージを B 案に決める' },
    level: '☆☆',
    sentences: [
      { id: 'T1', text: { en: 'We compared two package designs, A and B, for the new product.', ja: '新商品のパッケージについて、A 案と B 案を比べた。' } },
      { id: 'T2', text: { en: 'At our booth at an industry trade show, we showed both designs to 50 visitors, and 62% said "I would rather buy B".', ja: '業界の展示会のブースで、来場者 50 人に両方を見せたところ、62% が「B 案の方が欲しい」と答えた。' } },
      { id: 'T3', text: { en: 'We also test-sold design B for one week at one of our own stores.', ja: 'さらに、直営店 1 店舗で 1 週間、B 案を試しに売ってみた。' } },
      { id: 'T4', text: { en: 'Design B was placed at eye level next to our best sellers, while design A stayed on the bottom shelf as usual.', ja: 'B 案は売れ筋商品と並べて目の高さの棚に、A 案はいつもどおり下の段に置いた。' } },
      { id: 'T5', text: { en: 'That week, design B sold more than design A.', ja: 'その週は、B 案の方が A 案より多く売れた。' } },
      { id: 'T6', text: { en: 'So we will go with design B.', ja: 'よって B 案を正式に採用する。' } },
    ],
    bugs: [
      {
        id: 'pkg-target',
        sentenceIds: ['T2'],
        question: 'target',
        explanation: {
          en: 'People at an industry trade show are industry insiders, not the shoppers who will actually buy it.',
          ja: '業界の展示会に来るのは業界の人たちで、実際に店で買うふつうのお客さんではありません。',
        },
      },
      {
        id: 'pkg-metric',
        sentenceIds: ['T2'],
        question: 'metric',
        explanation: {
          en: '"I would rather buy B" is just what people said. Saying it is not the same as paying for it.',
          ja: '「欲しい」は口で言っただけです。実際にお金を出して買うかどうかは別の話です。',
        },
      },
      {
        id: 'pkg-compare',
        sentenceIds: ['T4'],
        question: 'comparison',
        explanation: {
          en: 'B got the better shelf. Was it the design or the shelf that sold it? There is no way to tell.',
          ja: 'B 案だけ目立つ棚に置かれています。売れたのはデザインのおかげなのか、棚の位置のおかげなのか、区別できません。',
        },
      },
      {
        id: 'pkg-count',
        sentenceIds: ['T3'],
        question: 'trials',
        explanation: {
          en: 'Just one store for one week — that could easily be luck.',
          ja: '1 店舗で 1 週間、1 回きりです。たまたまの可能性が十分あります。',
        },
      },
    ],
    note: {
      en: 'T1, T5 and T6 are fine on their own. But the decision in T6 rests on all the weak points above, and T5 is a result from unequal shelf positions.',
      ja: 'T1・T5・T6 は、文そのものに問題はありません。ただし T6 の決定は上の弱点をすべて抱えたままですし、T5 も棚の位置がそろっていない条件での結果です。',
    },
  },
];
