import { CrosswordData, CrosswordCell, CrosswordClue } from "@/types";

interface WordEntry {
  word: string;
  clue: string;
}

export function generateCrossword(wordEntries: WordEntry[]): CrosswordData {
  const SIZE = 15;
  const grid: CrosswordCell[][] = Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => ({
      letter: "",
      isBlack: true,
    }))
  );

  const placed: {
    word: string;
    clue: string;
    row: number;
    col: number;
    direction: "across" | "down";
  }[] = [];

  const sorted = [...wordEntries]
    .filter((e) => e.word.length >= 3 && e.word.length <= 12)
    .sort((a, b) => b.word.length - a.word.length)
    .slice(0, 14);

  if (sorted.length === 0) return buildResult(grid, placed, SIZE);

  const firstWord = sorted[0].word.toUpperCase();
  const startCol = Math.floor((SIZE - firstWord.length) / 2);
  const startRow = Math.floor(SIZE / 2);

  placeWord(grid, firstWord, startRow, startCol, "across");
  placed.push({
    word: firstWord,
    clue: sorted[0].clue,
    row: startRow,
    col: startCol,
    direction: "across",
  });

  for (let i = 1; i < sorted.length; i++) {
    const entry = sorted[i];
    const word = entry.word.toUpperCase();
    let bestPlacement = null;

    for (const placedWord of placed) {
      for (let wi = 0; wi < word.length; wi++) {
        for (let pi = 0; pi < placedWord.word.length; pi++) {
          if (word[wi] !== placedWord.word[pi]) continue;

          let row: number, col: number;
          const newDir: "across" | "down" =
            placedWord.direction === "across" ? "down" : "across";

          if (placedWord.direction === "across") {
            col = placedWord.col + pi;
            row = placedWord.row - wi;
          } else {
            row = placedWord.row + pi;
            col = placedWord.col - wi;
          }

          if (canPlace(grid, word, row, col, newDir, SIZE)) {
            bestPlacement = { row, col, direction: newDir };
            break;
          }
        }
        if (bestPlacement) break;
      }
      if (bestPlacement) break;
    }

    if (bestPlacement) {
      placeWord(grid, word, bestPlacement.row, bestPlacement.col, bestPlacement.direction);
      placed.push({
        word,
        clue: entry.clue,
        row: bestPlacement.row,
        col: bestPlacement.col,
        direction: bestPlacement.direction,
      });
    }
  }

  return buildResult(grid, placed, SIZE);
}

function placeWord(
  grid: CrosswordCell[][],
  word: string,
  row: number,
  col: number,
  direction: "across" | "down"
) {
  for (let i = 0; i < word.length; i++) {
    const r = direction === "down" ? row + i : row;
    const c = direction === "across" ? col + i : col;
    grid[r][c] = { ...grid[r][c], letter: word[i], isBlack: false };
  }
}

function canPlace(
  grid: CrosswordCell[][],
  word: string,
  row: number,
  col: number,
  direction: "across" | "down",
  SIZE: number
): boolean {
  if (row < 0 || col < 0) return false;
  const endRow = direction === "down" ? row + word.length - 1 : row;
  const endCol = direction === "across" ? col + word.length - 1 : col;
  if (endRow >= SIZE || endCol >= SIZE) return false;

  // Check cell before start — must be black or boundary
  if (direction === "across") {
    if (col > 0 && !grid[row][col - 1].isBlack) return false;
    if (endCol < SIZE - 1 && !grid[row][endCol + 1].isBlack) return false;
  } else {
    if (row > 0 && !grid[row - 1][col].isBlack) return false;
    if (endRow < SIZE - 1 && !grid[endRow + 1][col].isBlack) return false;
  }

  let hasIntersection = false;

  for (let i = 0; i < word.length; i++) {
    const r = direction === "down" ? row + i : row;
    const c = direction === "across" ? col + i : col;
    const cell = grid[r][c];

    if (!cell.isBlack) {
      if (cell.letter === word[i]) {
        hasIntersection = true;
        // At an intersection, the perpendicular direction must NOT extend the word further
        // (handled implicitly via the boundary checks above)
      } else {
        return false;
      }
    } else {
      // Empty cell — check perpendicular adjacency: neighbouring cells in the
      // perpendicular direction must be black (no accidental word merges)
      if (direction === "across") {
        const above = r > 0 && !grid[r - 1][c].isBlack;
        const below = r < SIZE - 1 && !grid[r + 1][c].isBlack;
        if (above || below) return false;
      } else {
        const left = c > 0 && !grid[r][c - 1].isBlack;
        const right = c < SIZE - 1 && !grid[r][c + 1].isBlack;
        if (left || right) return false;
      }
    }
  }

  return hasIntersection;
}

function buildResult(
  grid: CrosswordCell[][],
  placed: { word: string; clue: string; row: number; col: number; direction: "across" | "down" }[],
  SIZE: number
): CrosswordData {
  const numberedGrid: CrosswordCell[][] = grid.map((row) => row.map((c) => ({ ...c })));
  const clues: CrosswordClue[] = [];
  let clueNum = 1;

  const numberMap: Record<string, number> = {};

  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (numberedGrid[r][c].isBlack) continue;
      const startsAcross =
        (c === 0 || numberedGrid[r][c - 1].isBlack) &&
        c + 1 < SIZE &&
        !numberedGrid[r][c + 1].isBlack;
      const startsDown =
        (r === 0 || numberedGrid[r - 1][c].isBlack) &&
        r + 1 < SIZE &&
        !numberedGrid[r + 1][c].isBlack;

      if (startsAcross || startsDown) {
        numberedGrid[r][c].number = clueNum;
        numberMap[`${r},${c}`] = clueNum;
        clueNum++;
      }
    }
  }

  for (const p of placed) {
    const num = numberMap[`${p.row},${p.col}`];
    if (num !== undefined) {
      clues.push({
        number: num,
        clue: p.clue,
        answer: p.word,
        direction: p.direction,
        row: p.row,
        col: p.col,
        length: p.word.length,
      });
    }
  }

  clues.sort((a, b) => a.number - b.number || a.direction.localeCompare(b.direction));

  return { grid: numberedGrid, clues, size: SIZE };
}
