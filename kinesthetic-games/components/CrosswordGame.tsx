"use client";

import { useState, useRef } from "react";
import { GameSet } from "@/types";

interface Props {
  gameSet: GameSet;
  onBack: () => void;
}

export default function CrosswordGame({ gameSet, onBack }: Props) {
  const { crossword } = gameSet;
  const [userGrid, setUserGrid] = useState<string[][]>(() =>
    crossword.grid.map((row) => row.map((cell) => (cell.isBlack ? "#" : "")))
  );
  const [selectedCell, setSelectedCell] = useState<{ r: number; c: number } | null>(null);
  const [direction, setDirection] = useState<"across" | "down">("across");
  const [revealed, setRevealed] = useState(false);
  const [solved, setSolved] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[][]>(
    crossword.grid.map(() => crossword.grid[0].map(() => null))
  );

  const acrossClues = crossword.clues.filter((c) => c.direction === "across");
  const downClues = crossword.clues.filter((c) => c.direction === "down");

  const checkSolved = (grid: string[][]) => {
    for (let r = 0; r < crossword.size; r++) {
      for (let c = 0; c < crossword.size; c++) {
        const cell = crossword.grid[r][c];
        if (!cell.isBlack && grid[r][c] !== cell.letter) return false;
      }
    }
    return true;
  };

  const handleCellClick = (r: number, c: number) => {
    if (crossword.grid[r][c].isBlack) return;
    if (selectedCell?.r === r && selectedCell?.c === c) {
      setDirection((d) => (d === "across" ? "down" : "across"));
    } else {
      setSelectedCell({ r, c });
    }
    inputRefs.current[r]?.[c]?.focus();
  };

  const handleInput = (r: number, c: number, value: string) => {
    const letter = value.toUpperCase().replace(/[^A-Z]/g, "").slice(-1);
    const newGrid = userGrid.map((row) => [...row]);
    newGrid[r][c] = letter;
    setUserGrid(newGrid);

    if (letter) {
      let nr = r, nc = c;
      if (direction === "across") nc++;
      else nr++;
      if (nr < crossword.size && nc < crossword.size && !crossword.grid[nr][nc].isBlack) {
        setSelectedCell({ r: nr, c: nc });
        inputRefs.current[nr]?.[nc]?.focus();
      }
    }

    if (checkSolved(newGrid)) setSolved(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent, r: number, c: number) => {
    if (e.key === "Backspace" && !userGrid[r][c]) {
      let nr = r, nc = c;
      if (direction === "across") nc--;
      else nr--;
      if (nr >= 0 && nc >= 0 && !crossword.grid[nr][nc].isBlack) {
        setSelectedCell({ r: nr, c: nc });
        inputRefs.current[nr]?.[nc]?.focus();
        const newGrid = userGrid.map((row) => [...row]);
        newGrid[nr][nc] = "";
        setUserGrid(newGrid);
      }
    }
    // Arrow key navigation
    if (e.key === "ArrowRight") { e.preventDefault(); handleCellClick(r, Math.min(c + 1, crossword.size - 1)); }
    if (e.key === "ArrowLeft") { e.preventDefault(); handleCellClick(r, Math.max(c - 1, 0)); }
    if (e.key === "ArrowDown") { e.preventDefault(); handleCellClick(Math.min(r + 1, crossword.size - 1), c); }
    if (e.key === "ArrowUp") { e.preventDefault(); handleCellClick(Math.max(r - 1, 0), c); }
  };

  const revealAll = () => {
    const newGrid = crossword.grid.map((row) =>
      row.map((cell) => (cell.isBlack ? "#" : cell.letter))
    );
    setUserGrid(newGrid);
    setRevealed(true);
    setSolved(true);
  };

  const reset = () => {
    setUserGrid(crossword.grid.map((row) => row.map((cell) => (cell.isBlack ? "#" : ""))));
    setRevealed(false);
    setSolved(false);
  };

  const getWordStart = (r: number, c: number, dir: "across" | "down") => {
    if (dir === "across") {
      let cc = c;
      while (cc > 0 && !crossword.grid[r][cc - 1].isBlack) cc--;
      return `${r},${cc}`;
    } else {
      let rr = r;
      while (rr > 0 && !crossword.grid[rr - 1][c].isBlack) rr--;
      return `${rr},${c}`;
    }
  };

  const selectedWordStart = selectedCell ? getWordStart(selectedCell.r, selectedCell.c, direction) : null;

  const isSameWord = (r: number, c: number) => {
    if (!selectedWordStart) return false;
    return getWordStart(r, c, direction) === selectedWordStart;
  };

  const isHighlighted = (r: number, c: number) => {
    if (!selectedCell) return false;
    if (direction === "across") return r === selectedCell.r;
    return c === selectedCell.c;
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <div className="fixed inset-0 pointer-events-none">
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              "linear-gradient(#7c3aed 1px, transparent 1px), linear-gradient(90deg, #7c3aed 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="absolute top-0 left-0 w-96 h-96 rounded-full bg-violet-900/20 blur-[100px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 sm:mb-6 gap-2">
          <button onClick={onBack} className="flex items-center gap-1 text-gray-400 hover:text-white transition-colors text-sm shrink-0">
            ← Back
          </button>
          <div className="text-center min-w-0">
            <h1 className="text-lg sm:text-2xl font-black truncate">🔠 Crossword Puzzle</h1>
            <p className="text-gray-500 text-xs sm:text-sm truncate">{gameSet.topic}</p>
          </div>
          <div className="flex gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={reset}
              className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs sm:text-sm text-gray-300 transition-colors"
            >
              Reset
            </button>
            <button
              onClick={revealAll}
              className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-violet-600/30 hover:bg-violet-600/50 text-xs sm:text-sm text-violet-300 transition-colors"
            >
              Reveal
            </button>
          </div>
        </div>

        {solved && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-center font-semibold text-sm solved-glow">
            {revealed ? "✨ Answers revealed!" : "🎉 Puzzle solved! Excellent work!"}
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
          {/* Grid — horizontally scrollable on small screens */}
          <div className="flex-shrink-0 overflow-x-auto pb-2">
            <div className="inline-block bg-[#0d0d18] rounded-xl p-2 sm:p-3 border border-white/10">
              {crossword.grid.map((row, r) => (
                <div key={r} className="flex">
                  {row.map((cell, c) => {
                    if (cell.isBlack) {
                      return (
                        <div
                          key={c}
                          className="w-7 h-7 sm:w-8 sm:h-8 bg-[#1a1a2e]"
                          style={{ margin: "1px" }}
                        />
                      );
                    }
                    const isSelected = selectedCell?.r === r && selectedCell?.c === c;
                    const isWord = isSameWord(r, c);
                    const isHl = isHighlighted(r, c);
                    return (
                      <div
                        key={c}
                        className={`relative w-7 h-7 sm:w-8 sm:h-8 border cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-violet-500 border-violet-300"
                            : isWord
                            ? "bg-violet-900/60 border-violet-700"
                            : isHl
                            ? "bg-violet-900/30 border-violet-800/50"
                            : "bg-[#161625] border-white/10 hover:border-violet-500/50"
                        }`}
                        onClick={() => handleCellClick(r, c)}
                        style={{ margin: "1px" }}
                      >
                        {cell.number && (
                          <span className="absolute top-0 left-0.5 text-[6px] sm:text-[7px] text-yellow-400 leading-none font-bold">
                            {cell.number}
                          </span>
                        )}
                        <input
                          ref={(el) => {
                            if (!inputRefs.current[r]) inputRefs.current[r] = [];
                            inputRefs.current[r][c] = el;
                          }}
                          type="text"
                          maxLength={2}
                          value={userGrid[r][c]}
                          onChange={(e) => handleInput(r, c, e.target.value)}
                          onKeyDown={(e) => handleKeyDown(e, r, c)}
                          onClick={() => handleCellClick(r, c)}
                          className={`w-full h-full bg-transparent text-center text-[10px] sm:text-xs font-bold uppercase outline-none pt-1 crossword-input ${
                            revealed ? "text-violet-300" : "text-white"
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Clues — full height scroll panel */}
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 lg:overflow-y-auto lg:max-h-[calc(100vh-180px)]">
            <div>
              <h3 className="text-violet-400 font-bold text-xs uppercase tracking-wider mb-3 sticky top-0 bg-[#0a0a0f] py-1">
                Across
              </h3>
              <div className="space-y-1">
                {acrossClues.map((clue) => (
                  <button
                    key={`a-${clue.number}`}
                    onClick={() => {
                      setSelectedCell({ r: clue.row, c: clue.col });
                      setDirection("across");
                    }}
                    className="w-full text-left p-2 rounded-lg hover:bg-white/5 transition-colors text-sm group"
                  >
                    <span className="text-yellow-400 font-bold mr-2">{clue.number}.</span>
                    <span className="text-gray-300 group-hover:text-white transition-colors">{clue.clue}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-fuchsia-400 font-bold text-xs uppercase tracking-wider mb-3 sticky top-0 bg-[#0a0a0f] py-1">
                Down
              </h3>
              <div className="space-y-1">
                {downClues.map((clue) => (
                  <button
                    key={`d-${clue.number}`}
                    onClick={() => {
                      setSelectedCell({ r: clue.row, c: clue.col });
                      setDirection("down");
                    }}
                    className="w-full text-left p-2 rounded-lg hover:bg-white/5 transition-colors text-sm group"
                  >
                    <span className="text-yellow-400 font-bold mr-2">{clue.number}.</span>
                    <span className="text-gray-300 group-hover:text-white transition-colors">{clue.clue}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
