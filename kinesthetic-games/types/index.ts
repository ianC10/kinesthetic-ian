export interface ExtractedContent {
  text: string;
  title: string;
  sections: string[];
}

export interface CrosswordClue {
  number: number;
  clue: string;
  answer: string;
  direction: "across" | "down";
  row: number;
  col: number;
  length: number;
}

export interface CrosswordCell {
  letter: string;
  number?: number;
  across?: number;
  down?: number;
  isBlack: boolean;
}

export interface CrosswordData {
  grid: CrosswordCell[][];
  clues: CrosswordClue[];
  size: number;
}

export interface FlashCard {
  id: string;
  term: string;
  definition: string;
  category?: string;
}

export interface WordSearchData {
  grid: string[][];
  words: string[];
  size: number;
  clues: { word: string; clue: string }[];
  placements: WordPlacement[];
}

export interface WordPlacement {
  word: string;
  row: number;
  col: number;
  direction: "horizontal" | "vertical" | "diagonal";
}

export interface GameSet {
  crossword: CrosswordData;
  flashcards: FlashCard[];
  wordsearch: WordSearchData;
  topic: string;
  keywords: string[];
}
