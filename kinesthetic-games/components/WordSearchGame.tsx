"use client";

import { useState, useCallback, useRef } from "react";
import { GameSet } from "@/types";

interface Props {
  gameSet: GameSet;
  onBack: () => void;
}

interface Selection {
  start: { r: number; c: number } | null;
  current: { r: number; c: number } | null;
}

export default function WordSearchGame({ gameSet, onBack }: Props) {
  const { wordsearch } = gameSet;
  const [found, setFound] = useState<string[]>([]);
  const [selection, setSelection] = useState<Selection>({ start: null, current: null });
  const [isSelecting, setIsSelecting] = useState(false);
  const [wrongFlash, setWrongFlash] = useState(false);
  const [showClues, setShowClues] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);

  const getCellFromPoint = (x: number, y: number): { r: number; c: number } | null => {
    if (!gridRef.current) return null;
    const cells = gridRef.current.querySelectorAll("[data-cell]");
    for (const el of cells) {
      const rect = el.getBoundingClientRect();
      if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
        const [r, c] = (el.getAttribute("data-cell") || "").split(",").map(Number);
        return { r, c };
      }
    }
    return null;
  };

  const getHighlightedCells = useCallback((): Set<string> => {
    const cells = new Set<string>();
    if (!selection.start || !selection.current) return cells;

    const { r: sr, c: sc } = selection.start;
    const { r: er, c: ec } = selection.current;
    const dr = Math.sign(er - sr);
    const dc = Math.sign(ec - sc);

    const dRow = er - sr;
    const dCol = ec - sc;
    const isValid = dRow === 0 || dCol === 0 || Math.abs(dRow) === Math.abs(dCol);
    if (!isValid) return cells;

    let r = sr, c = sc;
    while (true) {
      cells.add(`${r},${c}`);
      if (r === er && c === ec) break;
      r += dr;
      c += dc;
    }
    return cells;
  }, [selection]);

  const getFoundCells = useCallback((): Map<string, string> => {
    const cells = new Map<string, string>();
    for (const placement of wordsearch.placements) {
      if (!found.includes(placement.word)) continue;
      for (let i = 0; i < placement.word.length; i++) {
        const r =
          placement.direction === "vertical" || placement.direction === "diagonal"
            ? placement.row + i
            : placement.row;
        const c =
          placement.direction === "horizontal" || placement.direction === "diagonal"
            ? placement.col + i
            : placement.col;
        cells.set(`${r},${c}`, placement.word);
      }
    }
    return cells;
  }, [found, wordsearch.placements]);

  const checkSelection = (start: { r: number; c: number }, end: { r: number; c: number }) => {
    const dr = Math.sign(end.r - start.r);
    const dc = Math.sign(end.c - start.c);

    let word = "";
    let r = start.r, c = start.c;
    const maxLen = Math.max(Math.abs(end.r - start.r), Math.abs(end.c - start.c)) + 1;

    for (let i = 0; i < maxLen; i++) {
      if (r < 0 || r >= wordsearch.size || c < 0 || c >= wordsearch.size) break;
      word += wordsearch.grid[r][c];
      r += dr;
      c += dc;
    }

    const reversed = word.split("").reverse().join("");

    for (const w of wordsearch.words) {
      if ((w === word || w === reversed) && !found.includes(w)) {
        setFound((prev) => [...prev, w]);
        return;
      }
    }

    setWrongFlash(true);
    setTimeout(() => setWrongFlash(false), 400);
  };

  // Mouse handlers
  const handleMouseDown = (r: number, c: number) => {
    setIsSelecting(true);
    setSelection({ start: { r, c }, current: { r, c } });
  };
  const handleMouseEnter = (r: number, c: number) => {
    if (isSelecting) setSelection((prev) => ({ ...prev, current: { r, c } }));
  };
  const handleMouseUp = () => {
    if (isSelecting && selection.start && selection.current) {
      checkSelection(selection.start, selection.current);
    }
    setIsSelecting(false);
    setSelection({ start: null, current: null });
  };

  // Touch handlers
  const handleTouchStart = (e: React.TouchEvent, r: number, c: number) => {
    e.preventDefault();
    setIsSelecting(true);
    setSelection({ start: { r, c }, current: { r, c } });
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    e.preventDefault();
    const touch = e.touches[0];
    const cell = getCellFromPoint(touch.clientX, touch.clientY);
    if (cell && isSelecting) {
      setSelection((prev) => ({ ...prev, current: cell }));
    }
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    e.preventDefault();
    if (isSelecting && selection.start && selection.current) {
      checkSelection(selection.start, selection.current);
    }
    setIsSelecting(false);
    setSelection({ start: null, current: null });
  };

  const highlighted = getHighlightedCells();
  const foundCells = getFoundCells();

  const wordColors = [
    "#a855f7", "#ec4899", "#f97316", "#06b6d4",
    "#10b981", "#eab308", "#3b82f6", "#ef4444",
    "#8b5cf6", "#14b8a6", "#f59e0b", "#6366f1",
  ];

  const wordColorMap = new Map(
    wordsearch.words.map((w, i) => [w, wordColors[i % wordColors.length]])
  );

  const allFound = found.length === wordsearch.words.length;

  return (
    <div
      className="min-h-screen bg-[#0a0a0f] text-white"
      onMouseUp={handleMouseUp}
      onTouchEnd={handleTouchEnd}
    >
      <div className="fixed inset-0 pointer-events-none">
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              "linear-gradient(#f97316 1px, transparent 1px), linear-gradient(90deg, #f97316 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="absolute top-0 left-0 w-96 h-96 rounded-full bg-orange-900/20 blur-[100px]" />
        <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-rose-900/20 blur-[100px]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-6 select-none">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 sm:mb-6 gap-2">
          <button onClick={onBack} className="text-gray-400 hover:text-white transition-colors text-sm shrink-0">
            ← Back
          </button>
          <div className="text-center min-w-0">
            <h1 className="text-lg sm:text-2xl font-black truncate">🔍 Word Search</h1>
            <p className="text-gray-500 text-xs sm:text-sm truncate">{gameSet.topic}</p>
          </div>
          <div className="text-sm text-orange-400 font-semibold shrink-0">
            {found.length}/{wordsearch.words.length} found
          </div>
        </div>

        {allFound && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-center font-semibold text-sm">
            🎉 All words found! Amazing!
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
          {/* Grid */}
          <div className="flex-shrink-0 overflow-x-auto pb-2">
            <div
              ref={gridRef}
              className={`inline-block rounded-xl p-2 sm:p-3 border transition-colors ${
                wrongFlash ? "border-red-500/50 bg-red-500/5" : "border-white/10 bg-[#0d0d18]"
              }`}
              onTouchMove={handleTouchMove}
            >
              {wordsearch.grid.map((row, r) => (
                <div key={r} className="flex">
                  {row.map((letter, c) => {
                    const key = `${r},${c}`;
                    const isHl = highlighted.has(key);
                    const foundWord = foundCells.get(key);
                    const foundColor = foundWord ? wordColorMap.get(foundWord) : undefined;

                    return (
                      <div
                        key={c}
                        data-cell={`${r},${c}`}
                        className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center text-[10px] sm:text-xs font-bold cursor-pointer transition-all rounded"
                        style={{
                          margin: "1px",
                          backgroundColor: foundColor
                            ? `${foundColor}25`
                            : isHl
                            ? "rgba(249,115,22,0.3)"
                            : "transparent",
                          color: foundColor || (isHl ? "#f97316" : "#94a3b8"),
                          border: foundColor
                            ? `1px solid ${foundColor}50`
                            : isHl
                            ? "1px solid rgba(249,115,22,0.5)"
                            : "1px solid transparent",
                        }}
                        onMouseDown={() => handleMouseDown(r, c)}
                        onMouseEnter={() => handleMouseEnter(r, c)}
                        onTouchStart={(e) => handleTouchStart(e, r, c)}
                      >
                        {letter}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Word list */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-orange-400 font-bold text-xs uppercase tracking-wider">Find These Words</h3>
              <button
                onClick={() => setShowClues(!showClues)}
                className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
              >
                {showClues ? "Hide clues" : "Show clues"}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {wordsearch.words.map((word) => {
                const isFound = found.includes(word);
                const color = wordColorMap.get(word) || "#94a3b8";
                const clue = wordsearch.clues.find((c) => c.word === word)?.clue;

                return (
                  <div
                    key={word}
                    className={`p-2 sm:p-2.5 rounded-lg border transition-all ${
                      isFound ? "bg-white/5 border-white/20" : "bg-transparent border-white/5"
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-xs sm:text-sm font-bold ${isFound ? "line-through opacity-50" : ""}`}
                        style={{ color: isFound ? color : "#e2e8f0" }}
                      >
                        {word}
                      </span>
                      {isFound && <span style={{ color }} className="text-xs">✓</span>}
                    </div>
                    {showClues && clue && (
                      <p className="text-xs text-gray-500 mt-0.5 leading-tight">{clue}</p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-500">
              <p className="font-semibold text-gray-400 mb-1">How to play</p>
              Click/tap and drag across letters to select a word. Words can go horizontally, vertically, or diagonally.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
