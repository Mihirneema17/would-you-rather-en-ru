export interface CompactBilingualText {
  en: string;
  ru: string;
}

export type CompactQuestionTuple = [
  id: string,
  phraseAIndex: number,
  phraseBIndex: number,
  seedVotesA: number,
  seedVotesB: number,
  promptIndex: number,
];

export interface CompactQuestionPack {
  prompts: CompactBilingualText[];
  phrases: CompactBilingualText[];
  items: Array<CompactQuestionTuple | Array<string | number>>;
}
