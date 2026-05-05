"use client";

import { useState, useCallback } from "react";
import { GameSet, ExtractedContent } from "@/types";
import CrosswordGame from "@/components/CrosswordGame";
import FlashCardGame from "@/components/FlashCardGame";
import WordSearchGame from "@/components/WordSearchGame";

type GameView = "dashboard" | "crossword" | "flashcards" | "wordsearch";

export default function Home() {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const [gameSet, setGameSet] = useState<GameSet | null>(null);
  const [currentView, setCurrentView] = useState<GameView>("dashboard");
  const [error, setError] = useState<string | null>(null);

  const processFile = useCallback(async (file: File) => {
    setError(null);
    setIsUploading(true);
    setUploadProgress("📄 Reading your file...");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) throw new Error("Upload failed");
      const { content }: { content: ExtractedContent } = await uploadRes.json();

      setIsUploading(false);
      setIsGenerating(true);
      setUploadProgress("🧠 Claude is analyzing your material...");

      const generateRes = await fetch("/api/generate-games", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      if (!generateRes.ok) throw new Error("Game generation failed");
      const { gameSet: gs }: { gameSet: GameSet } = await generateRes.json();

      setGameSet(gs);
      setUploadProgress("");
    } catch (err) {
      setError(String(err));
      setUploadProgress("");
    } finally {
      setIsUploading(false);
      setIsGenerating(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const isLoading = isUploading || isGenerating;

  if (currentView === "crossword" && gameSet)
    return <CrosswordGame gameSet={gameSet} onBack={() => setCurrentView("dashboard")} />;
  if (currentView === "flashcards" && gameSet)
    return <FlashCardGame gameSet={gameSet} onBack={() => setCurrentView("dashboard")} />;
  if (currentView === "wordsearch" && gameSet)
    return <WordSearchGame gameSet={gameSet} onBack={() => setCurrentView("dashboard")} />;

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-white overflow-x-hidden">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "linear-gradient(#7c3aed 1px, transparent 1px), linear-gradient(90deg, #7c3aed 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        <div className="absolute top-[-200px] left-[-200px] w-[600px] h-[600px] rounded-full bg-violet-900/20 blur-[120px]" />
        <div className="absolute bottom-[-200px] right-[-200px] w-[600px] h-[600px] rounded-full bg-fuchsia-900/20 blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-indigo-900/10 blur-[160px]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        {/* Hero */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/30 rounded-full px-4 py-1.5 text-violet-300 text-sm mb-6">
            <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
            VARK Learning Platform · Kinesthetic Module
          </div>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight mb-4 leading-tight">
            <span className="text-white">Learn By</span>{" "}
            <span
              className="text-transparent bg-clip-text"
              style={{ backgroundImage: "linear-gradient(135deg, #a78bfa, #f472b6, #fb923c)" }}
            >
              Doing
            </span>
          </h1>
          <p className="text-gray-400 text-base sm:text-lg max-w-xl mx-auto px-4">
            Upload any study material — PDF, PPTX, DOCX — and Claude AI instantly
            generates interactive games tailored to your content.
          </p>
        </div>

        {/* Upload Area */}
        {!gameSet && (
          <div className="max-w-2xl mx-auto mb-12">
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`relative rounded-2xl border-2 border-dashed transition-all duration-300 p-8 sm:p-12 text-center ${
                isDragging
                  ? "border-violet-400 bg-violet-500/10"
                  : "border-white/10 bg-white/5 hover:border-violet-500/50 hover:bg-violet-500/5"
              }`}
            >
              <input
                type="file"
                accept=".pdf,.pptx,.docx,.txt"
                onChange={handleFileInput}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                disabled={isLoading}
              />

              {isLoading ? (
                <div className="space-y-4 py-4">
                  <div className="flex justify-center">
                    <div className="relative w-16 h-16">
                      <div className="absolute inset-0 rounded-full border-2 border-violet-500/30" />
                      <div className="absolute inset-0 rounded-full border-2 border-t-violet-400 animate-spin" />
                      <div
                        className="absolute inset-2 rounded-full border-2 border-t-fuchsia-400 animate-spin"
                        style={{ animationDirection: "reverse", animationDuration: "0.8s" }}
                      />
                    </div>
                  </div>
                  <p className="text-violet-300 font-medium text-lg">{uploadProgress}</p>
                  <p className="text-gray-500 text-sm">This takes 10–20 seconds</p>
                </div>
              ) : (
                <>
                  <div className="text-5xl mb-4">📚</div>
                  <p className="text-white text-xl font-semibold mb-2">Drop your study material here</p>
                  <p className="text-gray-400 mb-6 text-sm sm:text-base">Supports PDF, PowerPoint (.pptx), Word (.docx), and plain text</p>
                  <div className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-500 transition-colors rounded-xl px-6 py-3 text-white font-semibold pointer-events-none">
                    Browse Files →
                  </div>
                </>
              )}
            </div>

            {error && (
              <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
                ⚠️ {error}
              </div>
            )}
          </div>
        )}

        {/* Game Cards */}
        {gameSet && (
          <>
            <div className="text-center mb-8 sm:mb-10">
              <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 rounded-full px-5 py-2 text-emerald-300 text-sm mb-3 flex-wrap justify-center">
                ✅ Games generated for: <strong>{gameSet.topic}</strong>
              </div>
              <p className="text-gray-400 text-sm">
                {gameSet.keywords.length} keywords extracted · Choose a game below
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-10">
              <GameCard
                emoji="🔠"
                title="Crossword Puzzle"
                description="Fill in keyword answers using directional clues drawn from your material."
                gradient="from-violet-600 to-indigo-600"
                stats={[`${gameSet.crossword.clues.length} clues`]}
                onClick={() => setCurrentView("crossword")}
              />
              <GameCard
                emoji="🃏"
                title="Flash Cards"
                description="Flip through AI-generated term-definition cards. Test yourself on key concepts."
                gradient="from-fuchsia-600 to-pink-600"
                stats={[`${gameSet.flashcards.length} cards`]}
                onClick={() => setCurrentView("flashcards")}
              />
              <GameCard
                emoji="🔍"
                title="Word Search"
                description="Find hidden keywords in a letter grid. Each word is a key term from your notes."
                gradient="from-orange-500 to-rose-600"
                stats={[`${gameSet.wordsearch.words.length} words`]}
                onClick={() => setCurrentView("wordsearch")}
              />
            </div>

            <div className="text-center">
              <button
                onClick={() => { setGameSet(null); setCurrentView("dashboard"); }}
                className="text-gray-400 hover:text-white transition-colors text-sm underline underline-offset-4"
              >
                ↩ Upload a different file
              </button>
            </div>
          </>
        )}

        {/* How it works */}
        {!gameSet && (
          <div className="max-w-3xl mx-auto mt-12 sm:mt-16">
            <p className="text-center text-gray-500 text-xs uppercase tracking-widest mb-8">How it works</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-6">
              {[
                { step: "01", title: "Upload Material", desc: "Drop in any PDF, PPTX, or DOCX file from your coursework." },
                { step: "02", title: "Claude Analyzes", desc: "AI extracts key concepts, definitions, and relationships from your content." },
                { step: "03", title: "Play & Learn", desc: "Three kinesthetic games are instantly generated — tailored to your study material." },
              ].map((s) => (
                <div key={s.step} className="text-center px-4">
                  <div className="text-3xl font-black text-violet-500/30 mb-2">{s.step}</div>
                  <p className="text-white font-semibold mb-1">{s.title}</p>
                  <p className="text-gray-500 text-sm leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function GameCard({
  emoji, title, description, gradient, stats, onClick,
}: {
  emoji: string;
  title: string;
  description: string;
  gradient: string;
  stats: string[];
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group relative rounded-2xl overflow-hidden text-left transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1 w-full"
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-10 group-hover:opacity-20 transition-opacity`} />
      <div className="absolute inset-0 rounded-2xl border border-white/10 group-hover:border-white/20 transition-colors" />
      <div className="relative p-6">
        <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} text-2xl mb-5`}>
          {emoji}
        </div>
        <h3 className="text-white font-bold text-lg mb-2">{title}</h3>
        <p className="text-gray-400 text-sm leading-relaxed mb-4">{description}</p>
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">{stats.join(" · ")}</span>
          <span className={`text-sm font-semibold bg-gradient-to-r ${gradient} bg-clip-text text-transparent`}>Play →</span>
        </div>
      </div>
    </button>
  );
}
