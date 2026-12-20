// Stage 4 effect cards: business framing, short summaries of the original studies and their sources.
// Never write effect sizes here; every number on screen is computed from src/Data/ManyLabs1.json.

import type { LocalizedText } from '../I18n/LocalizedText';
import type { EffectId } from '../Stage4/Dataset.ts';

/** Text shown for one effect card. */
export type EffectContent = {
  id: EffectId;
  name: LocalizedText; // short card label
  scene: LocalizedText; // the business situation this experiment stands in for
  summary: LocalizedText; // 2–3 sentence summary of what participants saw (not a translation)
  treatment: LocalizedText; // short name of the treatment group
  comparison: LocalizedText; // short name of the comparison group
  outcome: LocalizedText; // what the effect measures
  source: string; // original study, as cited in Klein et al. (2014)
};

/** The six effects, keyed by id. */
export const stage4Effects: Record<EffectId, EffectContent> = {
  sunk: {
    id: 'sunk',
    name: { en: 'Prepaid tickets', ja: '前払いしたチケット' },
    scene: { en: 'Prepaid tickets: does having paid change what people do?', ja: '前払いしたチケット：払ったかどうかで行動が変わるか' },
    summary: {
      en: 'People imagine they have a ticket to a game on a freezing cold day. Half are told they paid a lot for it, the other half that a friend gave it to them for free. They then say how likely they are to go.',
      ja: '凍えるほど寒い日の試合のチケットを持っている場面を想像してもらう。半分の人には「高いお金を払って買った」、残りの人には「友人から無料でもらった」と伝え、試合に行くかどうかを答えてもらう。',
    },
    treatment: { en: 'Paid for it', ja: 'お金を払った' },
    comparison: { en: 'Got it free', ja: '無料でもらった' },
    outcome: { en: 'How likely to go (1 = stay at home, 9 = go to the game)', ja: '行く気持ち（1＝家にいる〜9＝試合に行く）' },
    source: 'Oppenheimer, D. M., Meyvis, T., & Davidenko, N. (2009). Instructional manipulation checks: Detecting satisficing to increase statistical power. Journal of Experimental Social Psychology, 45, 867–872. (adapted from Thaler, R. (1985). Mental accounting and consumer choice. Marketing Science, 4, 199–214.)',
  },
  scales: {
    id: 'scales',
    name: { en: 'Survey answer options', ja: '市場調査の選択肢' },
    scene: { en: 'Survey answer options: does the range of options change the answers?', ja: '市場調査の選択肢：刻み方で答えが変わるか' },
    summary: {
      en: 'People say how much TV they watch a day by picking an option. One group gets options cut finely at the low end, the other gets options cut finely at the high end. The question itself is the same.',
      ja: '1 日にテレビを見る時間を、選択肢から選んでもらう。一方の群には短い時間を細かく刻んだ選択肢を、もう一方には長い時間を細かく刻んだ選択肢を見せる。質問の文は同じ。',
    },
    treatment: { en: 'Options for long times', ja: '長い時間を刻んだ選択肢' },
    comparison: { en: 'Options for short times', ja: '短い時間を刻んだ選択肢' },
    outcome: { en: 'Share who said more than 2½ hours a day', ja: '「1 日 2 時間半より多い」と答えた人の割合' },
    source: 'Schwarz, N., Hippler, H. J., Deutsch, B., & Strack, F. (1985). Response scales: Effects of category range on reported behavior and comparative judgments. Public Opinion Quarterly, 49, 388–395.',
  },
  quote: {
    id: 'quote',
    name: { en: 'Name on the recommendation', ja: '推薦者の名前' },
    scene: { en: 'Whose name is on the recommendation: does it change agreement?', ja: '推薦者の名前：誰の言葉として示すかで同意が変わるか' },
    summary: {
      en: 'People read the same short quote about politics and say how much they agree. For one group it is presented as the words of a well-liked historical figure, for the other as the words of a widely disliked figure.',
      ja: '政治についての同じ短い一節を読み、どのくらい同意するかを答えてもらう。一方の群には好かれている歴史上の人物の言葉として、もう一方には広く嫌われている人物の言葉として示す。',
    },
    treatment: { en: 'Liked person’s words', ja: '好かれている人物の言葉' },
    comparison: { en: 'Disliked person’s words', ja: '嫌われている人物の言葉' },
    outcome: { en: 'Agreement (1 = strongly disagree, 9 = strongly agree)', ja: '同意の強さ（1＝まったく同意しない〜9＝強く同意する）' },
    source: 'Lorge, I., & Curtiss, C. C. (1936). Prestige, suggestion, and attitudes. The Journal of Social Psychology, 7, 386–402.',
  },
  reciprocity: {
    id: 'reciprocity',
    name: { en: 'Order of questions', ja: 'アンケートの質問順' },
    scene: { en: 'Order of survey questions: does the order change the answers?', ja: 'アンケートの質問順：順番で答えが変わるか' },
    summary: {
      en: 'People answer two questions: should our country let reporters from another country in, and should that country let our reporters in? One group gets the question about our country first, the other gets it second.',
      ja: '「自国は相手国の記者を受け入れるべきか」と「相手国は自国の記者を受け入れるべきか」の 2 つに答えてもらう。一方の群は自国についての質問を先に、もう一方は後に聞かれる。',
    },
    treatment: { en: 'Asked second', ja: '後に聞く' },
    comparison: { en: 'Asked first', ja: '先に聞く' },
    outcome: { en: 'Share who said our country should let the reporters in', ja: '「自国は受け入れるべき」と答えた人の割合' },
    source: 'Hyman, H. H., & Sheatsley, P. B. (1950). The current status of American public opinion. In J. C. Payne (Ed.), The teaching of contemporary affairs: 21st yearbook of the National Council of Social Studies (pp. 11–34). New York, NY: National Council of Social Studies.',
  },
  allowedforbidden: {
    id: 'allowedforbidden',
    name: { en: 'Survey wording', ja: 'アンケートの文言' },
    scene: { en: 'Survey wording: does the phrasing change support?', ja: 'アンケートの文言：言い回しで賛否が変わるか' },
    summary: {
      en: 'People answer yes or no about public speeches against democracy. One group is asked whether such speeches should be forbidden, the other whether they should be allowed. Both questions are about the same thing.',
      ja: '民主主義に反対する演説について「はい／いいえ」で答えてもらう。一方の群には「禁止すべきか」、もう一方には「許すべきか」と聞く。どちらも同じことを尋ねている。',
    },
    treatment: { en: 'Asked "forbid?"', ja: '「禁止すべきか」と聞く' },
    comparison: { en: 'Asked "allow?"', ja: '「許すべきか」と聞く' },
    outcome: { en: 'Share who would let the speeches happen', ja: '演説を許す側の答え（「許す」に「はい」／「禁止」に「いいえ」）の割合' },
    source: 'Rugg, D. (1941). Experiments in wording questions: II. Public Opinion Quarterly, 5, 91–92.',
  },
  framing: {
    id: 'framing',
    name: { en: 'Gain or loss wording', ja: '訴求文の書き方' },
    scene: { en: 'How the offer is written: gains or losses, does it change the choice?', ja: '訴求文の書き方：得の表現と損の表現で選択が変わるか' },
    summary: {
      en: 'People choose between two plans against a disease outbreak: one with a sure result and one with a chance result. One group reads the plans described by how many people will be saved, the other by how many will die. The plans are the same.',
      ja: '感染症の流行に備える 2 つの案（結果が確実な案と、確率で決まる案）から 1 つを選んでもらう。一方の群には「助かる人数」で、もう一方には「亡くなる人数」で案を説明する。案の中身は同じ。',
    },
    treatment: { en: 'Written as deaths (losses)', ja: '亡くなる人数で書く（損の表現）' },
    comparison: { en: 'Written as lives saved (gains)', ja: '助かる人数で書く（得の表現）' },
    outcome: { en: 'Share who chose the chance plan', ja: '確率で決まる案を選んだ人の割合' },
    source: 'Tversky, A., & Kahneman, D. (1981). The framing of decisions and the psychology of choice. Science, 211, 453–458.',
  },
};
