export type Winner = 'A' | 'B' | 'none';
export type Confidence = 1 | 2 | 3;

export type Case = {
  id: string;
  title: string;
  variantA: string; // description
  variantB: string;
  metric: string; // e.g. "広告収益"
  winner: Winner;
  effectPct: number; // B relative to A
  story: string; // reveal text
  source: string | null; // citation; null if dummy
  verified: boolean; // false = dummy for demo
};

export type Prediction = {
  winner: Winner;
  effectPct: number;
  confidence: Confidence;
};

export const QUESTIONS = ['比較', '対象', '指標', '回数'] as const;
export type Question = (typeof QUESTIONS)[number];

export type MemoBug = {
  id: string;
  sentenceIds: string[]; // the bug counts as found if the tag is on any of these
  question: Question;
  explanation: string;
};

export type MemoSentence = { id: string; text: string };

export type Memo = {
  id: string;
  title: string;
  level: string;
  sentences: MemoSentence[];
  bugs: MemoBug[];
  note: string; // extra commentary shown on reveal
};
