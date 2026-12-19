import type { Memo } from '../Types';

export const memos: Memo[] = [
  {
    id: 'memo-chat',
    title: 'AI チャットサポートの全社展開',
    level: '☆',
    sentences: [
      { id: 'S1', text: '当社は 4 月に問い合わせ窓口へ AI チャットサポートを導入した。' },
      { id: 'S2', text: '4 月の問い合わせ解決率は前月比で 15% 向上した。' },
      { id: 'S3', text: '同じ 4 月には FAQ ページの全面改訂も公開している。' },
      { id: 'S4', text: '導入前に開発部の社員 10 名に試用してもらったところ、全員が「使いやすい」と回答した。' },
      { id: 'S5', text: '以上から、AI チャットサポートの効果は明らかであり、来月から全製品の窓口に展開する。' },
    ],
    bugs: [
      {
        id: 'chat-compare',
        sentenceIds: ['S2', 'S3'],
        question: '比較',
        explanation:
          '同じ時期に FAQ ページの改訂も行われており、解決率の向上が AI チャットの効果か FAQ の効果か切り分けられません。年度の切り替わりで問い合わせの種類が変わった可能性もあります。（S2 と S3 のどちらに付けても正解）',
      },
      {
        id: 'chat-target',
        sentenceIds: ['S4'],
        question: '対象',
        explanation: '開発部の社員は製品に詳しく、顧客を代表しません。本当の顧客で試す必要があります。',
      },
      {
        id: 'chat-metric',
        sentenceIds: ['S4'],
        question: '指標',
        explanation: '「使いやすい」は自己報告（言葉）です。実際に問い合わせが解決できたか（行動）を測っていません。',
      },
      {
        id: 'chat-count',
        sentenceIds: ['S2'],
        question: '回数',
        explanation: '1 か月に 1 回の前月比較だけです。月ごとのばらつきや偶然の可能性を排除できません。',
      },
    ],
    note: 'S1 は事実の記述、S5 は結論文なので、文自体には問題がありません。ただし S5 は上記の問題をすべて引き継いでおり、「効果は明らか」とは言えません。',
  },
  {
    id: 'memo-package',
    title: '新パッケージデザインの採用',
    level: '☆☆',
    sentences: [
      { id: 'T1', text: '新商品のパッケージについて、A 案と B 案を比較した。' },
      { id: 'T2', text: '業界展示会のブースで来場者 50 名に両案を見せたところ、62% が「B 案の方が欲しい」と答えた。' },
      { id: 'T3', text: 'さらに、直営店 1 店舗で 1 週間、B 案を試験販売した。' },
      { id: 'T4', text: 'B 案は売れ筋商品と同じ目線の高さの棚に、A 案は従来どおり下段に置いた。' },
      { id: 'T5', text: '試験販売の週は B 案の販売数が A 案を上回った。' },
      { id: 'T6', text: 'したがって B 案を正式採用する。' },
    ],
    bugs: [
      {
        id: 'pkg-target',
        sentenceIds: ['T2'],
        question: '対象',
        explanation: '展示会の来場者は業界関係者で、一般の購買者ではありません。',
      },
      {
        id: 'pkg-metric',
        sentenceIds: ['T2'],
        question: '指標',
        explanation: '「欲しい」は言葉であって、購買行動ではありません。',
      },
      {
        id: 'pkg-compare',
        sentenceIds: ['T4'],
        question: '比較',
        explanation: '棚の位置がそろっておらず、売れた差がデザインの効果か棚の位置の効果か区別できません。',
      },
      {
        id: 'pkg-count',
        sentenceIds: ['T3'],
        question: '回数',
        explanation: '1 店舗・1 週間の 1 回だけです。偶然の可能性を排除できません。',
      },
    ],
    note: 'T1・T5・T6 は文自体には問題がありません。ただし T6 の結論は、上記の問題を引き継いでいます。T5 も、棚の位置が違う条件での結果である点に注意が必要です。',
  },
];
