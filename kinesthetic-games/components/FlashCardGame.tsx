"use client";

import { useState } from "react";
import { GameSet } from "@/types";

interface Props {
  gameSet: GameSet;
  onBack: () => void;
}

export default function FlashCardGame({ gameSet, onBack }: Props) {
  const { flashcards } = gameSet;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [known, setKnown] = useState<Set<string>>(new Set());
  const [unknown, setUnknown] = useState<Set<string>>(new Set());
  const [shuffled, setShuffled] = useState(flashcards);
  const [showSummary, setShowSummary] = useState(false);

  const card = shuffled[currentIndex];
  const progress = ((currentIndex + 1) / shuffled.length) * 100;

  const goNext = () => {
    setIsFlipped(false);
    setTimeout(() => {
      if (currentIndex < shuffled.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        setShowSummary(true);
      }
    }, 150);
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(currentIndex - 1), 150);
    }
  };

  const markKnown = () => {
    setKnown((prev) => new Set([...prev, card.id]));
    goNext();
  };

  const markUnknown = () => {
    setUnknown((prev) => new Set([...prev, card.id]));
    goNext();
  };

  const shuffle = () => {
    const arr = [...flashcards].sort(() => Math.random() - 0.5);
    setShuffled(arr);
    setCurrentIndex(0);
    setIsFlipped(false);
    setKnown(new Set());
    setUnknown(new Set());
    setShowSummary(false);
  };

  const restart = () => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setKnown(new Set());
    setUnknown(new Set());
    setShowSummary(false);
    setShuffled(flashcards);
  };

  if (showSummary) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] text-white flex flex-col items-center justify-center px-4 sm:px-6">
        <div className="fixed inset-0 pointer-events-none">
          <div
            className="absolute inset-0 opacity-5"
            style={{
              backgroundImage:
                "linear-gradient(#ec4899 1px, transparent 1px), linear-gradient(90deg, #ec4899 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-fuchsia-900/20 blur-[100px]" />
        </div>
        <div className="relative z-10 text-center max-w-md w-full">
          <div className="text-6xl mb-6">🎉</div>
          <h2 className="text-3xl font-black mb-2">Session Complete!</h2>
          <p className="text-gray-400 mb-8">{gameSet.topic}</p>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4">
              <div className="text-3xl font-black text-emerald-400">{known.size}</div>
              <div className="text-emerald-300 text-sm">Knew it ✓</div>
            </div>
            <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-4">
              <div className="text-3xl font-black text-rose-400">{unknown.size}</div>
              <div className="text-rose-300 text-sm">Need practice ✗</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 justify-center">
            <button onClick={restart} className="px-5 py-2.5 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 font-semibold transition-colors">
              Study Again
            </button>
            <button onClick={shuffle} className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 font-semibold transition-colors">
              Shuffle & Retry
            </button>
            <button onClick={onBack} className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 transition-colors">
              ← Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <div className="fixed inset-0 pointer-events-none">
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              "linear-gradient(#ec4899 1px, transparent 1px), linear-gradient(90deg, #ec4899 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-fuchsia-900/20 blur-[100px]" />
        <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-pink-900/20 blur-[100px]" />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 gap-2">
          <button onClick={onBack} className="text-gray-400 hover:text-white transition-colors text-sm shrink-0">
            ← Back
          </button>
          <div className="text-center min-w-0">
            <h1 className="text-lg sm:text-2xl font-black truncate">🃏 Flash Cards</h1>
            <p className="text-gray-500 text-xs sm:text-sm truncate">{gameSet.topic}</p>
          </div>
          <button onClick={shuffle} className="text-gray-400 hover:text-white transition-colors text-sm shrink-0">
            🔀 Shuffle
          </button>
        </div>

        {/* Progress */}
        <div className="mb-6">
          <div className="flex justify-between text-xs text-gray-500 mb-2">
            <span>
              {currentIndex + 1} / {shuffled.length}
            </span>
            <span>
              {known.size} known · {unknown.size} to review
            </span>
          </div>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${progress}%`, background: "linear-gradient(90deg, #a855f7, #ec4899)" }}
            />
          </div>
        </div>

        {/* Card */}
        <div
          className="cursor-pointer mb-6"
          onClick={() => setIsFlipped(!isFlipped)}
          style={{ perspective: "1200px" }}
        >
          <div
            className="relative w-full transition-transform duration-500"
            style={{
              height: "clamp(240px, 35vw, 320px)",
              transformStyle: "preserve-3d",
              transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
            }}
          >
            {/* Front */}
            <div
              data-face="front"
              className="absolute inset-0 rounded-2xl border border-white/10 flex flex-col items-center justify-center p-6 sm:p-8 text-center"
              style={{ backfaceVisibility: "hidden", background: "linear-gradient(135deg, #1a0a2e, #0d0d1a)" }}
            >
              {card.category && (
                <span className="absolute top-4 left-4 text-xs text-fuchsia-400 bg-fuchsia-500/10 border border-fuchsia-500/20 rounded-full px-3 py-1">
                  {card.category}
                </span>
              )}
              <div className="text-xs text-gray-500 uppercase tracking-widest mb-3">Term</div>
              <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">{card.term}</h2>
              <div className="mt-4 text-gray-600 text-sm">Click to reveal definition →</div>
            </div>

            {/* Back */}
            <div
              data-face="back"
              className="absolute inset-0 rounded-2xl border border-fuchsia-500/30 flex flex-col items-center justify-center p-6 sm:p-8 text-center"
              style={{
                backfaceVisibility: "hidden",
                transform: "rotateY(180deg)",
                background: "linear-gradient(135deg, #2a0a3e, #1a0a2e)",
              }}
            >
              {card.category && (
                <span className="absolute top-4 left-4 text-xs text-fuchsia-400 bg-fuchsia-500/10 border border-fuchsia-500/20 rounded-full px-3 py-1">
                  {card.category}
                </span>
              )}
              <div className="text-xs text-fuchsia-400 uppercase tracking-widest mb-3">Definition</div>
              <p className="text-gray-200 text-base sm:text-lg leading-relaxed">{card.definition}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 sm:gap-3 justify-center mb-4">
          <button
            onClick={markUnknown}
            className="flex-1 py-2.5 sm:py-3 rounded-xl bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 text-rose-400 font-semibold transition-colors text-sm"
          >
            ✗ Need Practice
          </button>
          <button
            onClick={() => setIsFlipped(!isFlipped)}
            className="px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 font-semibold transition-colors text-sm"
          >
            Flip
          </button>
          <button
            onClick={markKnown}
            className="flex-1 py-2.5 sm:py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 text-emerald-400 font-semibold transition-colors text-sm"
          >
            ✓ Got It
          </button>
        </div>

        {/* Nav */}
        <div className="flex justify-center gap-4">
          <button
            onClick={goPrev}
            disabled={currentIndex === 0}
            className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 text-sm transition-colors"
          >
            ← Prev
          </button>
          <button onClick={goNext} className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm transition-colors">
            Skip →
          </button>
        </div>
      </div>
    </div>
  );
}
