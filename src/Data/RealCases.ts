// The Stage 3 cases: real, documented decisions replayed under a disguised name. Add facts only with a citation.
import type { RealCase } from '../Types';

/** The cases of the "ask, then decide" stage, easiest first. */
export const realCases: RealCase[] = [
  {
    id: 'mail-poll-1936',
    difficulty: 1,
    disguisedName: { en: "A national magazine's poll", ja: 'ある全国誌の世論調査' },
    realName: { en: "The Literary Digest's 1936 US presidential election poll", ja: 'The Literary Digest 誌の 1936 年米国大統領選世論調査' },
    era: { en: '1930s, US presidential election', ja: '1930年代・アメリカ大統領選挙' },
    memo: {
      en: 'Again this year, our magazine ran a large mail-in poll on the presidential election. We mailed ballots to about 10 million people and got about 2.4 million back. In the final count, Challenger B had 1,293,669 votes and Incumbent A had 972,897. Our poll has picked the winner of every presidential election since 1924. So we want to put "Challenger B will win" on the cover of the next issue as our prediction.',
      ja: '当誌は今年も大統領選の大規模な郵送世論調査を行った。調査票は約1,000万人に送付し、約240万票の回答を得た。最終集計では挑戦者Bが1,293,669票、現職Aが972,897票だった。当誌の調査は1924年以降の大統領選で勝者を当て続けている。よって、次号の表紙で「挑戦者Bの勝利」を予測として掲載したい。',
    },
    decisionPrompt: { en: 'You are the editor-in-chief. Do you print this prediction?', ja: 'あなたは編集長です。この予測を掲載しますか？' },
    questions: [
      {
        id: 'q1',
        label: { en: 'Who were the ballots sent to?', ja: '調査票は誰に送ったのか？' },
        availability: 'decision-time',
        answer: {
          en: 'Mainly people in telephone directories and car registration lists. Other lists were used too, such as club and association member lists, voter lists, occupational records, and mail-order and city address lists.',
          ja: '電話帳と自動車登録簿が中心。ほかにクラブや団体の名簿、有権者名簿、職業別の記録、通信販売や都市の住所録などを使った。',
        },
        isKey: true,
        relatedQuestions: ['target'],
        revealNote: null,
        source: null,
      },
      {
        id: 'q2',
        label: { en: 'What share of the people we mailed sent it back?', ja: '送った人のうち、何割が返送したのか？' },
        availability: 'decision-time',
        answer: { en: 'About 2.4 million of about 10 million ballots came back (about 24%).', ja: '約1,000万通のうち、返送は約240万通（約24%）。' },
        isKey: true,
        relatedQuestions: ['target'],
        revealNote: null,
        source: null,
      },
      {
        id: 'q3',
        label: { en: 'Do the people who sent it back support a different candidate from those who did not?', ja: '返送した人と返送しなかった人で、支持する候補は違うのか？' },
        availability: 'no-record',
        answer: { en: 'No record at the time of the decision.', ja: '判断時点では記録なし。' },
        isKey: true,
        relatedQuestions: ['target'],
        revealNote: null,
        source: null,
      },
      {
        id: 'q4',
        label: { en: 'What do other polling organizations, using different methods, predict?', ja: '別の方法で調べた他の調査機関は何と予測しているか？' },
        availability: 'decision-time',
        answer: {
          en: "Other organizations polling with different methods (such as Organization X) predict that Incumbent A will win (Organization X's pre-election forecast: Incumbent A gets 55.7% of the two-party vote).",
          ja: '別の手法で調査した他の調査機関（調査機関Xなど）は、現職Aの勝利を予測している（調査機関Xの選挙前予測は、二大政党の得票のうち現職A 55.7%）。',
        },
        isKey: true,
        relatedQuestions: ['comparison'],
        revealNote: null,
        source: null,
      },
      {
        id: 'q5',
        label: { en: 'Are there enough responses?', ja: '回答数は十分か？' },
        availability: 'decision-time',
        answer: { en: 'About 2.4 million. That is very large for a poll.', ja: '約240万票。世論調査としては非常に大きい。' },
        isKey: false,
        relatedQuestions: ['trials'],
        revealNote: { en: 'A big sample does not fix a bias.', ja: '標本が大きくても、偏りは直らない。' },
        source: null,
      },
      {
        id: 'q6',
        label: { en: 'How good is its track record?', ja: '過去の的中実績はどうか？' },
        availability: 'decision-time',
        answer: { en: 'It has picked the winner of every presidential election since 1924.', ja: '1924年以降の大統領選で勝者を当ててきた。' },
        isKey: false,
        relatedQuestions: ['trials'],
        revealNote: { en: "Being right in the past does not guarantee that this year's method is right.", ja: '過去の的中は、今回の調査方法が正しい保証にならない。' },
        source: null,
      },
    ],
    tickets: 3,
    options: [
      {
        id: 'publish',
        label: { en: 'Print it', ja: '掲載する' },
        feedback: { en: 'This is what the magazine actually did. The prediction turned out to be badly wrong.', ja: '実際に誌が行った判断。結果は大外れだった。' },
      },
      {
        id: 'hold',
        label: { en: 'Do not print it', ja: '掲載を見送る' },
        feedback: {
          en: 'As it turned out, this avoided a big miss. But if you cannot explain why you held back, you will trust the same poll again next time.',
          ja: '結果的には大外れを避けられた。ただし、なぜ見送るのかを説明できなければ、次も同じ調査を信じてしまう。',
        },
      },
      {
        id: 'check',
        label: { en: "Check the other organizations' forecasts and how the people who did not reply lean, then decide", ja: '他の調査機関の予測や、返送しなかった人の傾向を確かめてから判断する' },
        feedback: { en: 'Once a forecast made a different way disagreed, it was well worth checking.', ja: '別の方法による予測が食い違っている時点で、確認する価値は高かった。' },
      },
    ],
    outcome: {
      en: "In the real election, Incumbent A won by a landslide with about 61% of the vote (60.8%). The magazine's prediction was far off.",
      ja: '実際の選挙では現職Aが得票率約61%（60.8%）で圧勝した。誌の予測は大きく外れた。',
    },
    hindsightFacts: [
      {
        text: {
          en: "In a survey the next year (May 1937), about 75% of Challenger B's supporters said they had sent back the ballot, against 57% of Incumbent A's supporters. The people who replied were themselves lopsided.",
          ja: '翌1937年5月の調査では、挑戦者B支持者の約75%が投票用紙を返送したと答えたのに対し、現職A支持者は57%だった。返送した人そのものが偏っていた。',
        },
        source: 'Lusinchi (2012), p. 32 (citing Cahalan & Meier 1939)',
      },
      {
        text: {
          en: 'Of the 19.6-point error in the prediction, an estimated 5.9 points came from who the ballots were sent to, and 13.7 points from the skew in who did not send them back (non-response bias). The author says this analysis is not conclusive, though.',
          ja: '予測の誤差 19.6 ポイントのうち、送付先の偏りによる分は 5.9 ポイント、返送しなかった人の偏り（無回答バイアス）による分は 13.7 ポイントと推定されている。ただし著者自身、この分析は決定的なものではないと述べている。',
        },
        source: 'Lusinchi (2012), pp. 38–40',
      },
      {
        text: {
          en: 'It was long widely believed that the cause was mailing lists skewed toward well-off people who owned phones and cars. But two later studies conclude that the main cause was the skew in who did not reply.',
          ja: '「電話や車を持つ富裕層に偏った名簿が原因」という説明が広く信じられてきたが、後の2つの研究は、主な原因は無回答の偏りだったとしている。',
        },
        source: 'Lusinchi (2012), p. 44',
      },
    ],
    maskedNames: [
      { masked: { en: 'Incumbent A', ja: '現職A' }, real: { en: 'Franklin Roosevelt', ja: 'フランクリン・ルーズベルト' } },
      { masked: { en: 'Challenger B', ja: '挑戦者B' }, real: { en: 'Alf Landon', ja: 'アルフ・ランドン' } },
      { masked: { en: 'Organization X', ja: '調査機関X' }, real: { en: 'Gallup', ja: 'ギャラップ' } },
      { masked: { en: 'Two later studies', ja: '後の2つの研究' }, real: { en: 'Squire (1988) and Lusinchi (2012)', ja: 'Squire (1988) と Lusinchi (2012)' } },
    ],
    sources: ['Lusinchi, D. (2012). "President" Landon and the 1936 Literary Digest Poll: Were Automobile and Telephone Owners to Blame? Social Science History, 36(1), 23–54.', 'Squire, P. (1988). Why the 1936 Literary Digest Poll Failed. Public Opinion Quarterly, 52(1), 125–133.', 'The Literary Digest (1936, October 31). Final tally (Landon 1,293,669; Roosevelt 972,897).'],
  },
  {
    id: 'search-ads-2012',
    difficulty: 2,
    disguisedName: { en: "A large online store's search ads", ja: 'ある大手ECサイトの検索広告' },
    realName: { en: "eBay's search engine ads (a 2012 field experiment)", ja: 'eBay の検索エンジン広告（2012 年のフィールド実験）' },
    era: { en: '2010s, USA', ja: '2010年代・アメリカ' },
    memo: {
      en: 'We spend about $51 million a year on search engine ads. There are two kinds: ads shown for search words that include our company name (for example, "(our company name) shoes"), and ads shown for all other, general search words. Analysis done the usual way, without an experiment, estimates the return on investment (ROI) of search ads at over 1,400%. We want to keep spending at the same level next term.',
      ja: '当社は検索エンジン広告に年間約5,100万ドルを投じている。広告には 2 種類ある。当社名を含む検索語（例：「（社名）＋靴」）に出す広告と、それ以外の一般的な検索語に出す広告だ。実験を使わない従来の分析では、検索広告の投資利益率（ROI）は1,400%を超えると推計される。来期も同じ規模で継続したい。',
    },
    decisionPrompt: { en: 'You approve the budget. What do you decide?', ja: 'あなたは予算の承認者です。どう判断しますか？' },
    questions: [
      {
        id: 'q1',
        label: { en: 'What kind of users click the ads?', ja: '広告をクリックしているのは、どんな利用者か？' },
        availability: 'decision-time',
        answer: {
          en: 'Many are regulars who buy often. Even for users who buy 50 or more times a year, 4% of their purchases come through a search ad click.',
          ja: '普段から頻繁に買う常連客が多い。年50回以上購入する利用者でも、購入の4%は検索広告のクリックを経由している。',
        },
        isKey: true,
        relatedQuestions: ['target'],
        revealNote: null,
        source: null,
      },
      {
        id: 'q2',
        label: { en: 'Besides the ad, what do people see when they search for our company name?', ja: '社名で検索した人には、広告以外に何が表示されるのか？' },
        availability: 'decision-time',
        answer: { en: 'Our site also shows up in the normal (free) search results.', ja: '通常の（無料の）検索結果にも当社のサイトが表示される。' },
        isKey: true,
        relatedQuestions: ['comparison'],
        revealNote: null,
        source: null,
      },
      {
        id: 'q3',
        label: { en: 'How do we count what the ads achieved?', ja: '広告の「成果」はどう数えているのか？' },
        availability: 'decision-time',
        answer: {
          en: 'Everything a user bought within 24 hours after clicking an ad is counted as the result of the ad.',
          ja: '広告をクリックした利用者が、その後24時間以内に購入したすべての額を成果として数えている。',
        },
        isKey: true,
        relatedQuestions: ['metric'],
        revealNote: null,
        source: null,
      },
      {
        id: 'q4',
        label: { en: 'Do we have data comparing with areas or periods without ads?', ja: '広告を出していない地域や期間と比べたデータはあるか？' },
        availability: 'no-record',
        answer: { en: 'No record at the time of the decision (no experiment to compare has been run).', ja: '判断時点では記録なし（比較のための実験は行っていない）。' },
        isKey: true,
        relatedQuestions: ['comparison'],
        revealNote: null,
        source: null,
      },
      {
        id: 'q5',
        label: { en: 'Do the ads get a lot of clicks?', ja: '広告のクリック数は多いのか？' },
        availability: 'decision-time',
        answer: { en: 'Yes, many. Ad spending goes up with the number of clicks.', ja: 'クリックは多い。広告費はクリック数に応じて増えている。' },
        isKey: false,
        relatedQuestions: ['metric'],
        revealNote: { en: 'Lots of clicks is not the same as the ads creating sales.', ja: 'クリックが多いことと、広告が売上を生んだことは別。' },
        source: null,
      },
      {
        id: 'q6',
        label: { en: 'Is this way of measuring common in the industry?', ja: 'この測り方は業界で一般的か？' },
        availability: 'decision-time',
        answer: { en: 'Yes. Measuring results by linking clicks to purchases is commonly used in the industry.', ja: '業界では、クリックと購入の結びつきから成果を測る方法が一般的に使われている。' },
        isKey: false,
        relatedQuestions: ['comparison'],
        revealNote: { en: 'Being the common way of measuring does not make it right.', ja: '業界で一般的な測り方であることは、正しさの保証にならない。' },
        source: null,
      },
    ],
    tickets: 3,
    options: [
      {
        id: 'continue',
        label: { en: 'Keep spending at the same level', ja: '同じ規模で継続する' },
        feedback: { en: 'A later experiment showed that most of the ad money went on customers who would have bought anyway, without the ads.', ja: '後の実験で、広告費の大部分は、広告がなくても買っていた客に使われていたと分かった。' },
      },
      {
        id: 'stop',
        label: { en: 'Stop all search ads', ja: '全面的に停止する' },
        feedback: {
          en: 'For ads on search words with the company name, this turned out to be right. But ads on general search words did work for new customers and customers who had not bought for a while. Stopping everything loses that effect too.',
          ja: '社名を含む検索語の広告については、結果的に正しかった。ただし一般的な検索語の広告は、新規客や久しぶりの客には効いていた。全面停止ではその効果も失う。',
        },
      },
      {
        id: 'test',
        label: { en: 'Turn the ads off in some areas or on some search engines, compare, then decide', ja: '一部の地域や検索エンジンで広告を止めて比較してから判断する' },
        feedback: { en: 'This is what the company actually did. It showed which parts of the other two decisions were right and which were wrong.', ja: '実際にこの会社が行ったこと。そこから、ほかの 2 つの判断の正しい部分と誤った部分が見分けられた。' },
      },
    ],
    outcome: {
      en: 'In 2012, the company ran experiments that switched the ads off and compared. The real effect of the search ads was only a small fraction of what the no-experiment estimate said. The ROI of ads on general search words was estimated at −63% (95% confidence interval: −124% to −3%).',
      ja: '2012年に広告を止めて比較する実験を行った結果、実験を使わない推計に比べ、検索広告の実際の効果はごく一部にすぎなかった。一般的な検索語への広告の ROI は −63%（95%信頼区間 −124%〜−3%）と推定された。',
    },
    hindsightFacts: [
      {
        text: {
          en: 'In March 2012, ads on search words with the company name were stopped on Yahoo! and MSN. 99.5% of the clicks that no longer came through the ads came back through the normal search results instead.',
          ja: '2012年3月、Yahoo! と MSN で社名を含む検索語への広告を停止した。広告経由で来なくなったクリックの 99.5% は、通常の検索結果経由で戻ってきた。',
        },
        source: 'Blake, Nosko & Tadelis (2015), Sec. 2',
      },
      {
        text: {
          en: 'Ads on general search words were stopped for 60 days in 68 of 210 US areas and compared with the areas that kept the ads. The sales increase from the ads was only 0.66% (95% confidence interval: −0.42% to 1.74%).',
          ja: '一般的な検索語の広告は、米国 210 地域のうち 68 地域で 60 日間停止し、広告を続けた地域と比べた。広告による売上の増加は 0.66%（95%信頼区間 −0.42%〜1.74%）にとどまった。',
        },
        source: 'Blake, Nosko & Tadelis (2015), Sec. 3, Table 1',
      },
      {
        text: {
          en: 'The ads had an effect on users who had bought nothing in the past year or had not bought for a while. For regulars who buy often, the effect was almost zero.',
          ja: '広告の効果が見られたのは、過去 1 年に購入がなかった利用者や、しばらく購入していなかった利用者だった。頻繁に買う常連客ではほぼゼロだった。',
        },
        source: 'Blake, Nosko & Tadelis (2015), Fig. 4',
      },
      {
        text: {
          en: 'The areas were not split purely at random; past sales trends were taken into account (a design close to a difference-in-differences analysis).',
          ja: '地域の割り当ては純粋な無作為ではなく、過去の売上の動きを考慮して分けている（差の差分析に近い設計）。',
        },
        source: 'Blake, Nosko & Tadelis (2015), Sec. 3.1',
      },
    ],
    maskedNames: [{ masked: { en: 'We / our company name', ja: '当社／（社名）' }, real: { en: 'eBay', ja: 'eBay' } }],
    sources: ['Blake, T., Nosko, C., & Tadelis, S. (2015). Consumer Heterogeneity and Paid Search Effectiveness: A Large-Scale Field Experiment. Econometrica, 83(1), 155–174.'],
  },
];
