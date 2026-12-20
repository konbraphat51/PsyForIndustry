// Pre-analysis of the Many Labs 1 data for Stage 4; writes Docs/ManyLabs1Analysis.md (English) and .ja.md (Japanese).
// Uses the same functions as the app (src/Stage4/*.ts, run with Node's built-in type stripping).
// Usage: node Scripts/AnalyzeManyLabs1.mjs

import { readFileSync, writeFileSync } from 'node:fs';
import { EFFECT_IDS, EFFECT_UNITS, findUnitScale } from '../src/Stage4/Dataset.ts';
import { TARGET_IDS, findMedianAge } from '../src/Stage4/Targets.ts';
import { groupArmsByVenue, findVenueWeight } from '../src/Stage4/VenueArms.ts';
import { COMPARISON_IDS, SIZE_IDS, computeTrueEffect, computeWithinVenueEffect, countChangedSlots, runPlan } from '../src/Stage4/Plan.ts';
import { MISSIONS, judgeMission } from '../src/Stage4/Missions.ts';

const RESAMPLES = 200;
const SEEDS = Array.from({ length: RESAMPLES }, (_, i) => i + 1);
const dataset = JSON.parse(readFileSync('src/Data/ManyLabs1.json', 'utf8'));
const { columns, venues } = dataset;
const rowCount = columns.venue.length;

/** Values reported in Klein et al. (2014), Table 2 (key statistic, N, weighted Cohen's d where legible). */
const PAPER = {
  sunk: { stat: 't', value: 10.83, n: 6330, d: 0.27 },
  scales: { stat: 'chi2', value: 342.4, n: 5899, d: 0.49 },
  quote: { stat: 't', value: 12.79, n: 6325, d: 0.32 },
  reciprocity: { stat: 'chi2', value: 135.3, n: 6276, d: 0.3 },
  allowedforbidden: { stat: 'chi2', value: 3088.7, n: 6292, d: null },
  framing: { stat: 'chi2', value: 516.4, n: 6271, d: 0.6 },
};

/** Coding of each effect as written by the preprocessing script. */
const CODING = {
  sunk: { group: 'sunkgroup', treatment: 'paid', comparison: 'free', outcome: 'sunkDV', meaning: ['1 = definitely stay at home … 9 = definitely go to the game', '1 = 家にいる … 9 = 試合に行く'] },
  scales: { group: 'scalesgroup', treatment: 'high category scale', comparison: 'low category scale', outcome: 'scales', meaning: ['1 = reported more than 2½ hours of TV a day, 0 = less', '1 = テレビを1日2時間半より多く見ると回答、0 = それ以下'] },
  quote: { group: 'quoteGroup', treatment: 'liked source', comparison: 'disliked source', outcome: 'quote', meaning: ['agreement with the quote, 1 = strongly disagree … 9 = strongly agree (reversed raw rating)', '引用への同意、1 = まったく同意しない … 9 = 強く同意する（元の評定を反転済み）'] },
  reciprocity: { group: 'reciprocitygroup', treatment: 'Asked second', comparison: 'Asked first', outcome: 'reciprocityus', meaning: ['1 = yes, the country should let the other country’s reporters in', '1 = 相手国の記者を受け入れるべき（はい）'] },
  allowedforbidden: { group: 'allowedforbiddenGroup', treatment: 'forbidden', comparison: 'allowed', outcome: 'allowedforbidden', meaning: ['1 = would let the speeches happen ("Yes" to allow / "No" to forbid)', '1 = 演説を許す側の回答（「許すべきか」に「はい」／「禁止すべきか」に「いいえ」）'] },
  framing: { group: 'gainlossgroup', treatment: 'People will die', comparison: 'People will be saved', outcome: 'gainlossDV', meaning: ['1 = chose the program with the uncertain (probability) outcome', '1 = 確率的な結果の案を選んだ'] },
};

const en = [];
const ja = [];
/** Appends a line to both reports (`jaText` defaults to the English text). */
function say(enText, jaText = enText) {
  en.push(enText);
  ja.push(jaText);
}
const f = (x, digits = 2) => (Number.isFinite(x) ? x.toFixed(digits) : 'n/a');
const pct = (x) => `${(x * 100).toFixed(1)}%`;
const unitOf = (effect) => [EFFECT_UNITS[effect] === 'points' ? 'pts' : 'scale (1–9)', EFFECT_UNITS[effect] === 'points' ? 'ポイント' : '9段階の尺度上の差'];
/** Mean and sample standard deviation. */
function describe(values) {
  const m = values.reduce((a, b) => a + b, 0) / values.length;
  const sd = Math.sqrt(values.reduce((s, x) => s + (x - m) ** 2, 0) / (values.length - 1));
  return { mean: m, sd };
}
/** Writes a markdown table to both reports (header pairs [en, ja]). */
function table(headers, rows) {
  say(`| ${headers.map((h) => h[0]).join(' | ')} |`, `| ${headers.map((h) => h[1]).join(' | ')} |`);
  say(`|${headers.map(() => '---').join('|')}|`);
  for (const r of rows) say(`| ${r.map((c) => (Array.isArray(c) ? c[0] : c)).join(' | ')} |`, `| ${r.map((c) => (Array.isArray(c) ? c[1] : c)).join(' | ')} |`);
  say('');
}

/** Rows of an effect with a known outcome. */
function validRows(effect) {
  const out = [];
  for (let i = 0; i < rowCount; i++) if (columns[`${effect}Outcome`][i] !== null) out.push(i);
  return out;
}

/** Pooled test statistic as in the paper: Pearson chi-square (2×2) for yes/no outcomes, Student t for ratings. */
function computePaperStatistic(effect) {
  const group = columns[`${effect}Group`];
  let outcome = columns[`${effect}Outcome`];
  // The paper tests the literal yes/no answer, so undo the "would allow" recoding for the forbidden wording.
  if (effect === 'allowedforbidden') outcome = outcome.map((y, i) => (y === null ? null : group[i] === 1 ? 1 - y : y));
  const rows = validRows(effect);
  const a = rows.filter((i) => group[i] === 1).map((i) => outcome[i]);
  const b = rows.filter((i) => group[i] === 0).map((i) => outcome[i]);
  const n = a.length + b.length;
  if (EFFECT_UNITS[effect] === 'points') {
    const a1 = a.filter((y) => y === 1).length;
    const b1 = b.filter((y) => y === 1).length;
    const cells = [
      [a1, a.length - a1],
      [b1, b.length - b1],
    ];
    const rowsSum = cells.map((r) => r[0] + r[1]);
    const colsSum = [cells[0][0] + cells[1][0], cells[0][1] + cells[1][1]];
    let chi2 = 0;
    for (let r = 0; r < 2; r++)
      for (let c = 0; c < 2; c++) {
        const expected = (rowsSum[r] * colsSum[c]) / n;
        chi2 += (cells[r][c] - expected) ** 2 / expected;
      }
    const phi = Math.sqrt(chi2 / n);
    return { stat: 'chi2', value: chi2, n, d: (2 * phi) / Math.sqrt(1 - phi * phi) };
  }
  const da = describe(a);
  const db = describe(b);
  const sp = Math.sqrt(((a.length - 1) * da.sd ** 2 + (b.length - 1) * db.sd ** 2) / (n - 2));
  const t = (da.mean - db.mean) / (sp * Math.sqrt(1 / a.length + 1 / b.length));
  return { stat: 't', value: Math.abs(t), n, d: Math.abs(da.mean - db.mean) / sp };
}

/** Venue-weighted within-venue difference with a normal 95% CI (display units). */
function computeOverallWithCi(effect, target = 'all') {
  const arms = groupArmsByVenue(dataset, effect, target);
  const outcome = columns[`${effect}Outcome`];
  const usable = arms.filter((a) => a.treatment.length > 1 && a.comparison.length > 1);
  const total = usable.reduce((s, a) => s + findVenueWeight(a), 0);
  let variance = 0;
  for (const a of usable) {
    const t = describe(a.treatment.map((i) => outcome[i]));
    const c = describe(a.comparison.map((i) => outcome[i]));
    variance += (findVenueWeight(a) / total) ** 2 * (t.sd ** 2 / a.treatment.length + c.sd ** 2 / a.comparison.length);
  }
  const estimate = computeWithinVenueEffect(
    dataset,
    effect,
    arms,
    arms.map((a) => a.venue),
  );
  const se = Math.sqrt(variance) * findUnitScale(effect);
  return { estimate, low: estimate - 1.96 * se, high: estimate + 1.96 * se };
}

const effectName = {
  sunk: ['Sunk costs (prepaid ticket)', '埋没費用（前払いしたチケット）'],
  scales: ['Low vs. high category scales (answer options)', '回答選択肢の刻み方（市場調査の選択肢）'],
  quote: ['Quote attribution (whose words)', '発言者の影響（推薦者の名前）'],
  reciprocity: ['Norm of reciprocity (question order)', '互恵性の規範（質問の順番）'],
  allowedforbidden: ['Allowed vs. forbidden (wording)', '「許すべきでない」と「禁止すべき」（言い回し）'],
  framing: ['Gain vs. loss framing', '利益と損失のフレーミング'],
};
const targetName = { all: ['Everyone', '全員'], female: ['Women', '女性'], male: ['Men', '男性'], younger: ['Younger (age < median)', '若い参加者（中央値未満）'], older: ['Older (age ≥ median)', '年長の参加者（中央値以上）'] };
const comparisonName = { c1: ['C1 random split in the same venue', 'C1 同じ会場で無作為に分けた群'], c2: ['C2 US venues vs. other countries', 'C2 米国の会場 対 米国外の会場'], c3: ['C3 online vs. in-lab venues', 'C3 オンラインの会場 対 対面の会場'] };
const sizeName = { oneVenue20: ['1 venue, 20 per group', '1 会場から各群 20 人'], oneVenueAll: ['1 venue, everyone', '1 会場の全員'], allVenues20: ['All venues, 20 per group each', '全会場から各群 20 人ずつ'] };
const medianAge = findMedianAge(dataset);

// ---- Title and data ----
say('# Many Labs 1: pre-analysis for Stage 4', '# Many Labs 1：ステージ4のための事前分析');
say('');
say('> Generated by `node Scripts/AnalyzeManyLabs1.mjs` from `src/Data/ManyLabs1.json`. Do not edit by hand.', '> `node Scripts/AnalyzeManyLabs1.mjs` が `src/Data/ManyLabs1.json` から生成しています。手で編集しないでください。');
say('');
say('## 1. Data', '## 1. データ');
say('');
say('Source: the OSF archive of Many Labs 1 (`pqf9r-osfstorage-archive.zip`), which contains `Datasets.zip` (SPSS `.sav` files, tab-delimited `.dat` files, `Codebook.xlsx`, a CC0 notice) and `DetailedCodebook.HTML.pages.zip` (the study pages and the experiment definition `manylabs2.expt.xml`). Stage 4 uses `Tab.delimited.Cleaned.dataset.WITH.variable.labels.dat` (the cleaned dataset with value labels).', '出典：Many Labs 1 の OSF アーカイブ（`pqf9r-osfstorage-archive.zip`）。中身は `Datasets.zip`（SPSS の `.sav`、タブ区切りの `.dat`、`Codebook.xlsx`、CC0 の表示）と `DetailedCodebook.HTML.pages.zip`（実験画面と実験定義 `manylabs2.expt.xml`）。ステージ4は、値ラベル付きの整理済みデータ `Tab.delimited.Cleaned.dataset.WITH.variable.labels.dat` を使う。');
say('');
const usVenues = venues.us.filter((x) => x === 1).length;
const onlineVenues = venues.online.filter((x) => x === 1).length;
const sexKnown = columns.sex.filter((x) => x !== null);
table(
  [
    ['Item', '項目'],
    ['Value', '値'],
  ],
  [
    [['Participants (rows)', '参加者（行数）'], rowCount],
    [['Venues (`sample`)', '会場（`sample`）'], venues.id.length],
    [['US / other countries (`us_or_international`)', '米国／米国外（`us_or_international`）'], `${usVenues} / ${venues.id.length - usVenues}`],
    [['Online / in-lab (`lab_or_online`)', 'オンライン／対面（`lab_or_online`）'], `${onlineVenues} / ${venues.id.length - onlineVenues}`],
    [['Women / men / unknown (`sex`)', '女性／男性／不明（`sex`）'], `${sexKnown.filter((x) => x === 0).length} / ${sexKnown.filter((x) => x === 1).length} / ${rowCount - sexKnown.length}`],
    [['Age known / unknown (`age`)', '年齢あり／不明（`age`）'], `${columns.age.filter((x) => x !== null).length} / ${columns.age.filter((x) => x === null).length}`],
    [['Median age (split for the age targets)', '年齢の中央値（年齢の対象の区切り）'], medianAge],
  ],
);
say('Each venue has a single value of `us_or_international` and `lab_or_online` (checked by the preprocessing script). Nationality: the data has `citizenship`, but Stage 4 uses the venue-level `us_or_international` flag, which the paper uses for its moderator tests. The paper reports 36 samples, 6,344 participants, 27 in-lab and 9 online, 25 US and 11 other countries (p. 143), which matches the table above.', '会場ごとに `us_or_international` と `lab_or_online` の値は 1 つに決まる（前処理スクリプトで確認）。国籍は `citizenship` 列もあるが、ステージ4では論文の調整変数の検定と同じ、会場単位の `us_or_international` を使う。論文の記載（36 サンプル、6,344 人、対面 27・オンライン 9、米国 25・米国外 11、p. 143）と上の表は一致する。');
say('');

// ---- Effects: coding, counts, missing values, balance ----
say('## 2. The six effects: coding, group sizes, missing values and balance', '## 2. 6 つの効果：コーディング、人数、欠損、バランス');
say('');
say('**Random assignment.** In the experiment definition (`manylabs2.expt.xml`) each of the six studies is a `<Branch type="group" select="1">` with the two versions as children (for reciprocity, two fixed-order sub-branches), so each participant gets one version picked by the system; we read this as random assignment. The paper states that the studies were run on the Project Implicit infrastructure in a randomized order and that experimenters did not know each participant’s condition (p. 146), and the note to Table 2 describes the replication as "a between-subjects design with random assignments". The balance tables below show no sizeable differences in sex or age between groups.', '**無作為割り当て**：実験定義（`manylabs2.expt.xml`）では、6 つの研究それぞれが `<Branch type="group" select="1">` で、2 つの版を子に持つ（互恵性は順番が固定された 2 つの下位ブランチ）。参加者ごとにシステムが 1 つの版を選ぶので、無作為割り当てと読める。論文には、研究は Project Implicit の基盤で無作為な順に実施され、実験者は各参加者の条件を知らなかったとある（p. 146）。表 2 の注にも「無作為割り当てによる参加者間計画」とある。下のバランス表でも、群の間で性別・年齢に大きな差はない。');
say('');
for (const effect of EFFECT_IDS) {
  const coding = CODING[effect];
  const group = columns[`${effect}Group`];
  const outcome = columns[`${effect}Outcome`];
  say(`### ${effectName[effect][0]}`, `### ${effectName[effect][1]}`);
  say('');
  say(`- Condition: \`${coding.group}\` — treatment = "${coding.treatment}", comparison = "${coding.comparison}"\n- Outcome: \`${coding.outcome}\` — ${coding.meaning[0]}\n- Effect = treatment − comparison, in ${unitOf(effect)[0]}`, `- 条件：\`${coding.group}\` — 施策 = "${coding.treatment}"、比較 = "${coding.comparison}"\n- 結果：\`${coding.outcome}\` — ${coding.meaning[1]}\n- 効果 = 施策 − 比較（単位：${unitOf(effect)[1]}）`);
  say('');
  const rowsFor = (g) => Array.from({ length: rowCount }, (_, i) => i).filter((i) => group[i] === g);
  const summarize = (rows) => {
    const valid = rows.filter((i) => outcome[i] !== null);
    const sexes = valid.map((i) => columns.sex[i]).filter((x) => x !== null);
    const ages = valid.map((i) => columns.age[i]).filter((x) => x !== null);
    const values = valid.map((i) => outcome[i]);
    return {
      n: valid.length,
      missing: rows.length - valid.length,
      range: `${Math.min(...values)}–${Math.max(...values)}`,
      female: sexes.filter((x) => x === 0).length / sexes.length,
      age: describe(ages),
      us: valid.filter((i) => venues.us[columns.venue[i]] === 1).length / valid.length,
      online: valid.filter((i) => venues.online[columns.venue[i]] === 1).length / valid.length,
    };
  };
  const t = summarize(rowsFor(1));
  const c = summarize(rowsFor(0));
  table(
    [
      ['Group', '群'],
      ['n (valid)', '人数（有効）'],
      ['Missing outcome', '結果の欠損'],
      ['Outcome range', '結果の範囲'],
      ['Women', '女性の割合'],
      ['Mean age (SD)', '平均年齢（SD）'],
      ['US venues', '米国の会場'],
      ['Online venues', 'オンラインの会場'],
    ],
    [
      [['Treatment', '施策'], t.n, t.missing, t.range, pct(t.female), `${f(t.age.mean, 1)} (${f(t.age.sd, 1)})`, pct(t.us), pct(t.online)],
      [['Comparison', '比較'], c.n, c.missing, c.range, pct(c.female), `${f(c.age.mean, 1)} (${f(c.age.sd, 1)})`, pct(c.us), pct(c.online)],
    ],
  );
}

// ---- (a) Overall effects and paper check ----
say('## 3. (a) Overall effect and check against the paper', '## 3. (a) 全体の効果と論文との照合');
say('');
say('"Overall true effect" in Stage 4 = the within-venue difference (treatment − comparison) of every venue, averaged with each venue weighted by its number of valid participants. Because assignment is random inside each venue, this compares like with like. The 95% CI uses the normal approximation of the stratified estimator. The "pooled" column ignores venues.', 'ステージ4の「全体の本当の効果」＝各会場の中での差（施策 − 比較）を、会場ごとの有効人数で重み付けして平均したもの。会場の中で無作為に割り当てているので、同じ条件どうしを比べていることになる。95%信頼区間は層別推定量の正規近似。「会場を無視」の列は全員をまとめて比べた値。');
say('');
const overallRows = [];
const checkRows = [];
for (const effect of EFFECT_IDS) {
  const o = computeOverallWithCi(effect);
  const outcome = columns[`${effect}Outcome`];
  const group = columns[`${effect}Group`];
  const rows = validRows(effect);
  const mean = (g) => describe(rows.filter((i) => group[i] === g).map((i) => outcome[i])).mean;
  overallRows.push([effectName[effect], unitOf(effect), f(o.estimate), `[${f(o.low)}, ${f(o.high)}]`, f((mean(1) - mean(0)) * findUnitScale(effect))]);
  const ours = computePaperStatistic(effect);
  const paper = PAPER[effect];
  const statName = ours.stat === 't' ? 't' : 'χ²';
  checkRows.push([effectName[effect], `${statName} = ${f(ours.value)} (N = ${ours.n})`, `${statName} = ${paper.value} (N = ${paper.n})`, f(ours.d), paper.d === null ? ['(not legible in our copy)', '（手元の写しで判読不可）'] : f(paper.d), Math.abs(ours.value - paper.value) / paper.value < 0.01 && ours.n === paper.n ? ['match', '一致'] : ['**differs**', '**不一致**']]);
}
table(
  [
    ['Effect', '効果'],
    ['Unit', '単位'],
    ['Overall true effect', '全体の本当の効果'],
    ['95% CI', '95%信頼区間'],
    ['Pooled (ignoring venues)', '会場を無視'],
  ],
  overallRows,
);
say('Check against Klein et al. (2014), Table 2 ("Key statistics", N, weighted effect size in Cohen’s d). We recompute the paper’s test on the pooled data: Pearson χ² (no continuity correction) for yes/no outcomes and Student’s t for ratings; d from χ² uses d = 2φ/√(1 − φ²). For allowed/forbidden the paper tests the literal yes/no answer, so the check undoes our "would allow" recoding.', 'Klein et al. (2014) の表 2（「主要な統計量」、N、重み付き効果量 Cohen の d）との照合。全員をまとめたデータで論文と同じ検定をやり直した：はい／いいえの結果はピアソンの χ²（連続性補正なし）、評定はスチューデントの t。χ² からの d は d = 2φ/√(1 − φ²)。「許す／禁止」は論文が「はい／いいえ」の回答そのものを検定しているので、照合では「許す側」への変換を元に戻している。');
say('');
table(
  [
    ['Effect', '効果'],
    ['This data', 'このデータ'],
    ['Paper', '論文'],
    ['d (this data)', 'd（このデータ）'],
    ['d (paper, weighted)', 'd（論文・重み付き）'],
    ['Result', '結果'],
  ],
  checkRows,
);

// ---- (b) Per venue ----
say('## 4. (b) Effect by venue', '## 4. (b) 会場ごとの効果');
say('');
const venueSummaryRows = [];
const venueTables = [];
for (const effect of EFFECT_IDS) {
  const arms = groupArmsByVenue(dataset, effect, 'all');
  const perVenue = arms.map((a) => ({ a, value: computeWithinVenueEffect(dataset, effect, arms, [a.venue]) }));
  const d = describe(perVenue.map((p) => p.value));
  const truth = computeTrueEffect(dataset, effect);
  venueSummaryRows.push([effectName[effect], f(truth), f(d.sd), f(Math.min(...perVenue.map((p) => p.value))), f(Math.max(...perVenue.map((p) => p.value))), perVenue.filter((p) => p.value * truth < 0).length]);
  venueTables.push({ effect, perVenue });
}
table(
  [
    ['Effect', '効果'],
    ['Overall', '全体'],
    ['SD across venues', '会場間の標準偏差'],
    ['Min', '最小'],
    ['Max', '最大'],
    ['Venues with the opposite sign', '逆向きの会場数'],
  ],
  venueSummaryRows,
);
for (const { effect, perVenue } of venueTables) {
  say(`<details><summary>${effectName[effect][0]}: all venues</summary>`, `<details><summary>${effectName[effect][1]}：全会場</summary>`);
  say('');
  table(
    [
      ['Venue', '会場'],
      ['US', '米国'],
      ['Online', 'オンライン'],
      ['n treatment', '施策の人数'],
      ['n comparison', '比較の人数'],
      ['Effect', '効果'],
    ],
    perVenue.map(({ a, value }) => [venues.id[a.venue], venues.us[a.venue] ? ['yes', 'はい'] : ['no', 'いいえ'], venues.online[a.venue] ? ['yes', 'はい'] : ['no', 'いいえ'], a.treatment.length, a.comparison.length, f(value)]),
  );
  say('</details>');
  say('');
}

// ---- (c) By target ----
say('## 5. (c) Effect by target (all venues, C1)', '## 5. (c) 対象ごとの効果（全会場・C1）');
say('');
table(
  [['Effect', '効果'], ...TARGET_IDS.map((t) => targetName[t])],
  EFFECT_IDS.map((effect) => [effectName[effect], ...TARGET_IDS.map((target) => f(computeOverallWithCi(effect, target).estimate))]),
);

// ---- (d) C2 / C3 ----
say('## 6. (d) Comparison cards C2 and C3 on all the data', '## 6. (d) 比較相手 C2・C3 を全データに当てはめた推計と偏り');
say('');
say('Treatment side = everyone in the treatment group at US (C2) or online (C3) venues; comparison side = everyone in the comparison group at the other venues. Bias = that estimate − C1 on the same venues and target (here all venues, so C1 = the target’s overall effect).', '施策側＝米国（C2）またはオンライン（C3）の会場の施策群の全員、比較側＝それ以外の会場の比較群の全員。偏り＝その推計 − 同じ会場・同じ対象での C1（ここでは全会場なので、その対象の全体の効果）。');
say('');
for (const comparison of ['c2', 'c3']) {
  table(
    [[`${comparisonName[comparison][0]}: estimate (bias)`, `${comparisonName[comparison][1]}：推計（偏り）`], ...TARGET_IDS.map((t) => targetName[t])],
    EFFECT_IDS.map((effect) => [
      effectName[effect],
      ...TARGET_IDS.map((target) => {
        // Everyone at all eligible venues = the all-venues estimate without its chance part.
        const all = runPlan(dataset, { effect, comparison, target, size: 'allVenues20' }, 1);
        return `${f(all.estimate - all.breakdown.chance)} (${f(all.breakdown.comparisonBias)})`;
      }),
    ]),
  );
}

// ---- (e) Resampling ----
say(`## 7. (e) Spread of the estimate by plan (${RESAMPLES} runs, seeds 1–${RESAMPLES}, target = everyone)`, `## 7. (e) 計画ごとの推計のばらつき（${RESAMPLES} 回、シード 1〜${RESAMPLES}、対象＝全員）`);
say('');
say('Each run picks venues and people exactly as the app does. Mean and SD of the estimate; the mean |bias| + |venue shift| is the quantity judged in mission 3.', '各回、アプリと同じ方法で会場と人を選ぶ。推計の平均と標準偏差、およびミッション3で判定に使う |比較相手の偏り| + |会場による違い| の平均。');
say('');
const spreadRows = [];
for (const effect of EFFECT_IDS)
  for (const comparison of COMPARISON_IDS)
    for (const size of SIZE_IDS) {
      const runs = SEEDS.map((seed) => runPlan(dataset, { effect, comparison, target: 'all', size }, seed));
      const d = describe(runs.map((r) => r.estimate));
      const fixError = describe(runs.map((r) => Math.abs(r.breakdown.comparisonBias) + Math.abs(r.breakdown.venueShift))).mean;
      spreadRows.push([effectName[effect], comparisonName[comparison], sizeName[size], f(d.mean), f(d.sd), f(fixError)]);
    }
table(
  [
    ['Effect', '効果'],
    ['Comparison', '比較相手'],
    ['Size', '規模'],
    ['Mean', '平均'],
    ['SD', '標準偏差'],
    ['Mean |bias| + |venue|', '|偏り| + |会場| の平均'],
  ],
  spreadRows,
);

// ---- Missions ----
say('## 8. Mission settings', '## 8. ミッションの数値');
say('');
/** Pass rate of a mission over the resampling seeds for a plan. */
const passRate = (mission, plan) => SEEDS.filter((seed) => judgeMission(mission, runPlan(dataset, plan, seed))).length / RESAMPLES;
const allPlans = (effect) => COMPARISON_IDS.flatMap((comparison) => TARGET_IDS.flatMap((target) => SIZE_IDS.map((size) => ({ effect, comparison, target, size }))));
const planLabel = (p) => [`${comparisonName[p.comparison][0]} × ${targetName[p.target][0]} × ${sizeName[p.size][0]}`, `${comparisonName[p.comparison][1]} × ${targetName[p.target][1]} × ${sizeName[p.size][1]}`];

const hit = MISSIONS.hit;
say(`### M1 Hit: ${effectName[hit.effect][0]}, T = ${hit.tolerance} pts`, `### M1 当てろ：${effectName[hit.effect][1]}、T = ${hit.tolerance} ポイント`);
say('');
const hitSd = describe(SEEDS.map((seed) => runPlan(dataset, { effect: hit.effect, comparison: 'c1', target: 'all', size: 'allVenues20' }, seed).estimate)).sd;
say(`Rule: T ≈ 1.5 × the SD of the best plan (C1 × everyone × all venues, SD = ${f(hitSd)}), rounded to a whole point. The best plan then usually passes, while one-venue or C2/C3 plans mostly fail. Pass rates (target = everyone):`, `決め方：最もよい計画（C1 × 全員 × 全会場、標準偏差 ${f(hitSd)}）の標準偏差の約 1.5 倍を、整数のポイントに丸めた。よい計画ならたいてい成功し、1 会場や C2・C3 の計画ではたいてい失敗する。成功率（対象＝全員）：`);
say('');
table(
  [
    ['Plan', '計画'],
    ['Pass rate', '成功率'],
  ],
  COMPARISON_IDS.flatMap((comparison) => SIZE_IDS.map((size) => ({ effect: hit.effect, comparison, target: 'all', size }))).map((p) => [planLabel(p), pct(passRate(hit, p))]),
);

const fool = MISSIONS.fool;
say(`### M2 Fool: ${effectName[fool.effect][0]}, goal = opposite sign`, `### M2 騙せ：${effectName[fool.effect][1]}、条件＝逆向きに見せる`);
say('');
const foolRates = allPlans(fool.effect).map((p) => ({ p, rate: passRate(fool, p) }));
const bestC1All = Math.max(...foolRates.filter((x) => x.p.comparison === 'c1' && x.p.size === 'allVenues20').map((x) => x.rate));
say(`Chosen because C2 has a large bias against the true effect, so "opposite sign" is reachable with C2 (or with one venue and luck), while C1 with all venues almost never reaches it for any target (at most ${pct(bestC1All)} of runs). "K times" is not used. Plans with the highest pass rates:`, `C2 の偏りが本当の効果と逆向きに大きいため、C2（あるいは 1 会場と運）で「逆向き」に届く。一方、C1 × 全会場はどの対象でもほとんど届かない（成功率は最高でも ${pct(bestC1All)}）。「K 倍」の条件は使わない。成功率の高い計画：`);
say('');
table(
  [
    ['Plan', '計画'],
    ['Pass rate', '成功率'],
  ],
  foolRates
    .sort((a, b) => b.rate - a.rate)
    .slice(0, 8)
    .map(({ p, rate }) => [planLabel(p), pct(rate)]),
);

const fix = MISSIONS.fix;
say(`### M3 Fix: ${effectName[fix.bossPlan.effect][0]}, B = ${fix.maxError} pts`, `### M3 見破れ：${effectName[fix.bossPlan.effect][1]}、B = ${fix.maxError} ポイント`);
say('');
const boss = runPlan(dataset, fix.bossPlan, fix.bossSeed);
say(`Boss’s plan: ${planLabel(fix.bossPlan)[0]} (estimate with seed ${fix.bossSeed}: ${f(boss.estimate)}; true effect ${f(boss.breakdown.trueEffect)}; |bias| + |venue| = ${f(Math.abs(boss.breakdown.comparisonBias) + Math.abs(boss.breakdown.venueShift))}). The bias does not shrink with more people, so only changing the comparison card to C1 fixes it. B is set below the error left by C3 so that swapping one wrong comparison for another does not pass. Every one-card change (effect card locked):`, `上司の計画：${planLabel(fix.bossPlan)[1]}（シード ${fix.bossSeed} での推計 ${f(boss.estimate)}、本当の効果 ${f(boss.breakdown.trueEffect)}、|偏り| + |会場| = ${f(Math.abs(boss.breakdown.comparisonBias) + Math.abs(boss.breakdown.venueShift))}）。この偏りは人数を増やしても消えないので、比較相手を C1 に替えたときだけ直る。C3 に替えても残るずれより B を小さくし、誤った比べ方どうしの入れ替えでは成功しないようにした。カード 1 枚の入れ替えすべて（施策カードは固定）：`);
say('');
const oneSwaps = allPlans(fix.bossPlan.effect).filter((p) => countChangedSlots(p, fix.bossPlan) === 1);
table(
  [
    ['Plan', '計画'],
    ['Mean |bias| + |venue|', '|偏り| + |会場| の平均'],
    ['Pass rate', '成功率'],
  ],
  oneSwaps.map((p) => [planLabel(p), f(describe(SEEDS.map((seed) => runPlan(dataset, p, seed)).map((r) => Math.abs(r.breakdown.comparisonBias) + Math.abs(r.breakdown.venueShift))).mean), pct(passRate(fix, p))]),
);

writeFileSync('Docs/ManyLabs1Analysis.md', en.join('\n'));
writeFileSync('Docs/ManyLabs1Analysis.ja.md', ja.join('\n'));
console.log('Wrote Docs/ManyLabs1Analysis.md and Docs/ManyLabs1Analysis.ja.md');
