// The Stage 4 cases: one decision measured in several ways. Use only published figures, with a citation.
import { computeTwoPartyShare } from '../Logic/Stage4';
import type { MethodComparisonCase } from '../Types';

// Final tally of the mail-in poll (The Literary Digest, 1936-10-31).
const POLL_CHALLENGER_VOTES = 1293669;
const POLL_INCUMBENT_VOTES = 972897;

/** Stage 4 cases: the main case first, then the optional second round. */
export const methodComparisonCases: MethodComparisonCase[] = [
  {
    id: 'general-search-ads-2012',
    disguisedName: { en: "A large online store's ads on general search words", ja: 'ある大手ECサイトの一般的な検索語への広告' },
    realName: { en: "eBay's search ads on general search words (2012, USA)", ja: 'eBay の一般的な検索語への検索広告（2012年、米国）' },
    intro: {
      en: 'In Stage 3 you found that the ads on search words with the company name were almost entirely wasted. So what about the ads on all the other, general search words (for example, "used guitar")? You are the person in charge of checking this.',
      ja: 'ステージ3で、社名を含む検索語の広告はほとんど無駄だったと分かった。では、残りの一般的な検索語（例：「中古 ギター」）への広告はどうか。あなたはこれを検証する担当者だ。',
    },
    criterionName: { en: 'ROI', ja: 'ROI' },
    criterionPrompt: { en: 'To keep the ads on general search words, what is the lowest ROI you need?', ja: '一般的な検索語の広告を続けるには、ROI が最低何%必要か' },
    criterionHelp: {
      en: 'In this case, ROI shows how much sales went up compared with the ad spending (calculated on sales, not profit). 0% means sales went up by the same amount as the ad spending. Below 0%, the ads do not even earn back their cost in sales.',
      ja: 'この事例の ROI は、広告費に対して売上がどれだけ増えたかを示す（利益ではなく売上で計算）。0% なら、広告費と同じ額だけ売上が増えたことを意味する。0% を下回ると、広告費を売上ですら取り戻せていない。',
    },
    criterionRange: { min: -100, max: 300, step: 5, initial: 0 },
    verdictLabels: { meets: { en: 'continue', ja: '継続' }, fails: { en: 'stop', ja: '停止' } },
    predictionPrompt: { en: 'What do you think the result will be?', ja: '結果はどのくらいになると思うか' },
    predictionBins: [
      { id: 'below-0', label: { en: '−100% to 0%', ja: '−100〜0%' }, min: -100, max: 0 },
      { id: '0-100', label: { en: '0% to 100%', ja: '0〜100%' }, min: 0, max: 100 },
      { id: '100-500', label: { en: '100% to 500%', ja: '100〜500%' }, min: 100, max: 500 },
      { id: '500-2000', label: { en: '500% to 2,000%', ja: '500〜2,000%' }, min: 500, max: 2000 },
      { id: 'over-2000', label: { en: '2,000% or more', ja: '2,000% 以上' }, min: 2000, max: null },
    ],
    axis: { min: -150, max: 300, ticks: [-150, -100, -50, 0, 50, 100, 150, 200, 250, 300] },
    estimates: [
      {
        id: 'raw-data',
        label: { en: 'Look at the data you have', ja: '手元のデータで見る' },
        description: { en: 'Look at how sales and ad spending move together, by area and by day, as they are.', ja: '地域ごと・日ごとの売上と広告費の関係を、そのまま見る' },
        effortText: { en: 'Effort: almost none / Time: same day', ja: '手間：ほぼなし ／ 時間：即日' },
        value: 4173,
        ciLow: 4139,
        ciHigh: 4205,
      },
      {
        id: 'adjusted',
        label: { en: 'Refine the analysis', ja: '分析を工夫する' },
        description: { en: 'Look again after statistically adjusting for differences between areas and between days.', ja: '地域の違い・日付の違いを統計的に調整して見る' },
        effortText: { en: "Effort: a few days of an analyst's work / Time: a few days", ja: '手間：分析担当者の数日分 ／ 時間：数日' },
        value: 1632,
        ciLow: 697,
        ciHigh: 2265,
      },
      {
        id: 'experiment',
        label: { en: 'Turn it off and compare', ja: '実際に止めて比べる' },
        description: { en: 'Stop the ads in some areas and compare them with the areas that kept the ads.', ja: '一部の地域で広告を止め、続けた地域と比べる' },
        effortText: {
          en: 'Effort: stop the ads for 60 days in 68 of 210 US areas, and take the risk of lower sales during that time / Time: about 2 months',
          ja: '手間：米国 210 地域のうち 68 地域で 60 日間広告を止め、その間の売上減少リスクを負う ／ 時間：約2か月',
        },
        value: -63,
        ciLow: -124,
        ciHigh: -3,
        showBand: true,
      },
    ],
    actual: null,
    explanation: [
      {
        en: 'Most of the people who clicked the ads were regular customers who would have come to the site another way even without the ads. That is why it looked as if the ads were bringing in customers.',
        ja: '広告をクリックする人の多くは常連客で、広告がなくても別の経路でサイトに来ていた。そのため、広告が客を連れてきたように見えていた。',
      },
      {
        en: 'Ad spending goes up with the number of clicks, so sales and ad spending appear to move together even if the ads have no effect.',
        ja: '広告費はクリック数に連動して増えるので、広告に効果がなくても、売上と広告費は一緒に動いて見える。',
      },
      {
        en: 'Statistically adjusting for differences between areas and days did not fix the gap. Clever analysis was no substitute for actually turning the ads off and comparing.',
        ja: '地域や日付の違いを統計的に調整しても、ずれは直らなかった。統計的な工夫は、実際に止めて比べることの代わりにはならなかった。',
      },
      {
        en: 'In the words of the paper itself: a simple regression gives the unrealistic result that "10% more ad spending brings 9% more sales". Adding adjustments brings this down to 1.3%. Even so, the true effect was about two orders of magnitude smaller than that, and could not be statistically told apart from zero.',
        ja: '論文自身の表現では、単純な回帰では「広告費を10%増やすと売上が9%増える」という非現実的な結果になる。調整を加えるとこれが 1.3% に下がる。それでも、本当の効果はそれより約 2 桁小さく、統計的にゼロと区別できなかった。',
      },
      {
        en: 'The effect of stopping all the ads on sales was +0.66% (95% confidence interval: −0.42% to +1.74%).',
        ja: '広告をすべて止めた場合の売上への影響は +0.66%（95%信頼区間 −0.42%〜+1.74%）だった。',
      },
      {
        en: 'A side note: the ads had an effect on users who had bought nothing in the past year and on users who had not bought for a while. For regulars who buy often, the effect was almost zero. The value of the experiment is not "all ads are wasted" but finding out who the ads work for.',
        ja: '補足：効果が見られたのは、過去 1 年に購入がなかった利用者や、しばらく購入していなかった利用者だった。頻繁に買う常連客ではほぼゼロだった。「広告は全部無駄」ではなく、「誰に効くか」が分かったことが実験の価値である。',
      },
    ],
    notes: [
      {
        en: 'The values for "Look at the data you have" and "Refine the analysis" are estimates the paper calculated to compare with the experiment. They are not the numbers the company actually used for its decisions.',
        ja: '「手元のデータで見る」と「分析を工夫する」の値は、論文が実験と比較するために計算した推計です。この会社が社内で実際に判断に使った数字ではありません。',
      },
      {
        en: '"Turn it off and compare" is not a purely random assignment. Areas were picked at random, then paired with areas whose past sales moved in a similar way (a difference-in-differences analysis).',
        ja: '「実際に止めて比べる」は純粋な無作為割り当てではありません。地域を無作為に選んだうえで、過去の売上の動きが似た地域同士を組にしています（差の差分析）。',
      },
      { en: 'ROI is calculated on sales, not on profit.', ja: 'ROI は利益ではなく売上で計算しています。' },
      {
        en: 'The confidence interval of the experiment is wide, so some uncertainty remains. But the whole interval is below 0%, so the conclusion that "the ads do not earn back their cost in sales" holds.',
        ja: '実験の信頼区間は広く、不確かさは残ります。ただし区間全体が 0% を下回っているため、「広告費を売上で回収できていない」という判断は揺らぎません。',
      },
    ],
    reflection: {
      prompt: {
        en: 'If you had not written down your criterion first, how do you think you would have taken the experiment\'s result of −63% after seeing 1,632% from "Refine the analysis"?',
        ja: 'もし基準を先に書いていなかったら、「分析を工夫する」で 1,632% を見たあとに、実験の −63% という結果を、あなたはどう受け止めたと思いますか？',
      },
      followUp: {
        en: 'As you saw in Stage 2, people make up plausible reasons after they see a result. Writing the criterion down first is how you guard against that.',
        ja: 'ステージ2で体験したように、人は結果を見たあとで、もっともらしい理由を作り上げます。基準を先に書くのは、それを防ぐためです。',
      },
    },
    maskedNames: [{ masked: { en: 'A large online store', ja: 'ある大手ECサイト' }, real: { en: 'eBay', ja: 'eBay' } }],
    sources: ['Blake, T., Nosko, C., & Tadelis, S. (2015). Consumer Heterogeneity and Paid Search Effectiveness: A Large-Scale Field Experiment. Econometrica, 83(1), 155–174. Table 1 (columns 1, 2 and 5), Sec. 3, Fig. 4.'],
    sourceNote: {
      en: 'Columns 3 and 4 of Table 1 (estimates using instrumental variables) are left out to keep the material simple.',
      ja: '表1の列3・列4（操作変数法による推計）は、教材を簡単にするため使っていません。',
    },
  },
  {
    id: 'mail-poll-1936',
    disguisedName: { en: "A national magazine's poll", ja: 'ある全国誌の世論調査' },
    realName: { en: "The Literary Digest's 1936 US presidential election poll", ja: 'The Literary Digest 誌の 1936 年米国大統領選世論調査' },
    intro: {
      en: 'A US presidential election in the 1930s. A national magazine wants to print its prediction of the result on the cover of its next issue. Two forecasts are at hand. You are the editor-in-chief.',
      ja: '1930年代のアメリカ大統領選挙。ある全国誌が、選挙結果の予測を次号の表紙に載せようとしている。手元には 2 つの予測がある。あなたは編集長だ。',
    },
    criterionName: { en: "Challenger B's vote share", ja: '挑戦者Bの得票率' },
    criterionPrompt: {
      en: 'If the forecast of Challenger B\'s vote share (as a share of the two main parties) is at least what %, will you put "Challenger B will win" on the cover?',
      ja: '挑戦者Bの得票率（二大政党の中での割合）の予測が何%以上なら、表紙に『挑戦者Bの勝利』を載せるか',
    },
    criterionHelp: null,
    criterionRange: { min: 45, max: 70, step: 1, initial: 50 },
    verdictLabels: { meets: { en: 'put it on the cover', ja: '載せる' }, fails: { en: 'do not put it on the cover', ja: '載せない' } },
    predictionPrompt: null,
    predictionBins: null,
    axis: { min: 30, max: 70, ticks: [30, 40, 50, 60, 70] },
    estimates: [
      {
        id: 'mail-poll',
        label: { en: 'Method A: a huge mail-in poll', ja: '方法A：大規模な郵送調査' },
        description: {
          en: `A large mail-in poll with about 2.4 million votes. Final count: Challenger B ${POLL_CHALLENGER_VOTES.toLocaleString('en-US')} votes, Incumbent A ${POLL_INCUMBENT_VOTES.toLocaleString('en-US')} votes. The value is Challenger B's share of these two numbers.`,
          ja: `約240万票の大規模郵送調査。最終集計は挑戦者B ${POLL_CHALLENGER_VOTES.toLocaleString('en-US')} 票、現職A ${POLL_INCUMBENT_VOTES.toLocaleString('en-US')} 票。この 2 つの数から挑戦者Bの割合を計算した値。`,
        },
        effortText: null,
        value: computeTwoPartyShare(POLL_CHALLENGER_VOTES, POLL_INCUMBENT_VOTES),
      },
      {
        id: 'other-forecast',
        label: { en: "Method B: Organization X's forecast", ja: '方法B：調査機関Xの予測' },
        description: {
          en: "The pre-election forecast of Organization X, which used a different method. Of the two-party vote: Incumbent A 55.7% (Challenger B 44.3%).",
          ja: '別の手法で調べた調査機関Xの選挙前予測。二大政党の得票のうち、現職A 55.7%（挑戦者B 44.3%）。',
        },
        effortText: null,
        value: 44.3,
      },
    ],
    actual: {
      label: { en: 'Actual result', ja: '実際の結果' },
      description: { en: 'Of the two-party vote: Incumbent A 62.5%, Challenger B 37.5%.', ja: '二大政党の得票のうち、現職A 62.5%、挑戦者B 37.5%。' },
      value: 37.5,
    },
    explanation: [
      { en: 'A sample with little bias matters more than a big sample.', ja: '大きな標本より、偏りの少ない標本が大事。' },
      {
        en: "But Method B also forecast Incumbent A's share 6.8 points lower than it really was. Even a good method still has errors.",
        ja: 'ただし方法Bも、現職Aの得票率を実際より 6.8 ポイント低く予測しており、良い方法でも誤差は残る。',
      },
    ],
    notes: [],
    reflection: null,
    maskedNames: [
      { masked: { en: 'A national magazine', ja: 'ある全国誌' }, real: { en: 'The Literary Digest', ja: 'The Literary Digest' } },
      { masked: { en: 'Incumbent A', ja: '現職A' }, real: { en: 'Franklin Roosevelt', ja: 'フランクリン・ルーズベルト' } },
      { masked: { en: 'Challenger B', ja: '挑戦者B' }, real: { en: 'Alf Landon', ja: 'アルフ・ランドン' } },
      { masked: { en: 'Organization X', ja: '調査機関X' }, real: { en: 'Gallup', ja: 'ギャラップ' } },
    ],
    sources: [
      'Lusinchi, D. (2012). "President" Landon and the 1936 Literary Digest Poll: Were Automobile and Telephone Owners to Blame? Social Science History, 36(1), 23–54. p. 44 and the figures in its tables.',
      'The Literary Digest (1936, October 31). Final tally (Landon 1,293,669; Roosevelt 972,897).',
    ],
    sourceNote: null,
  },
];
