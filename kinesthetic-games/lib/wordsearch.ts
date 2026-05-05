import { WordSearchData, WordPlacement } from "@/types";

export function generateWordSearch(
  wordClues: { word: string; clue: string }[]
): WordSearchData {
  const SIZE = 15;
  const candidates = wordClues
    .map((wc) => ({ ...wc, word: wc.word.toUpperCase() }))
    .filter((wc) => wc.word.length >= 3 && wc.word.length <= SIZE)
    .slice(0, 12);

  const grid: string[][] = Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => "")
  );

  const placements: WordPlacement[] = [];
  const directions: ("horizontal" | "vertical" | "diagonal")[] = [
    "horizontal",
    "vertical",
    "diagonal",
  ];

  // Track which words were actually placed successfully
  const placedWordClues: { word: string; clue: string }[] = [];

  for (const { word, clue } of candidates) {
    let placed = false;
    let attempts = 0;

    while (!placed && attempts < 150) {
      attempts++;
      const dir = directions[Math.floor(Math.random() * directions.length)];
      let maxRow = SIZE - 1;
      let maxCol = SIZE - 1;

      if (dir === "horizontal") maxCol = SIZE - word.length;
      else if (dir === "vertical") maxRow = SIZE - word.length;
      else {
        maxRow = SIZE - word.length;
        maxCol = SIZE - word.length;
      }

      if (maxRow < 0 || maxCol < 0) continue;

      const row = Math.floor(Math.random() * (maxRow + 1));
      const col = Math.floor(Math.random() * (maxCol + 1));

      if (canPlaceWord(grid, word, row, col, dir, SIZE)) {
        placeWord(grid, word, row, col, dir);
        placements.push({ word, row, col, direction: dir });
        placedWordClues.push({ word, clue });
        placed = true;
      }
    }
    // If word couldn't be placed after 150 attempts, it is silently skipped —
    // it will NOT appear in the word list so the player is never asked to find
    // something that doesn't exist in the grid.
  }

  // Fill empty cells with random letters
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (!grid[r][c]) {
        grid[r][c] = alphabet[Math.floor(Math.random() * alphabet.length)];
      }
    }
  }

  return {
    grid,
    words: placedWordClues.map((w) => w.word),   // only placed words
    size: SIZE,
    clues: placedWordClues.map((w) => ({ word: w.word, clue: w.clue })),
    placements,
  };
}

function canPlaceWord(
  grid: string[][],
  word: string,
  row: number,
  col: number,
  dir: "horizontal" | "vertical" | "diagonal",
  SIZE: number
): boolean {
  for (let i = 0; i < word.length; i++) {
    const r = dir === "vertical" || dir === "diagonal" ? row + i : row;
    const c = dir === "horizontal" || dir === "diagonal" ? col + i : col;
    if (r >= SIZE || c >= SIZE) return false;
    if (grid[r][c] && grid[r][c] !== word[i]) return false;
  }
  return true;
}

function placeWord(
  grid: string[][],
  word: string,
  row: number,
  col: number,
  dir: "horizontal" | "vertical" | "diagonal"
) {
  for (let i = 0; i < word.length; i++) {
    const r = dir === "vertical" || dir === "diagonal" ? row + i : row;
    const c = dir === "horizontal" || dir === "diagonal" ? col + i : col;
    grid[r][c] = word[i];
  }
}
