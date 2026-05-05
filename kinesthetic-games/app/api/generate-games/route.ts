import { NextRequest, NextResponse } from "next/server";
import { generateCrossword } from "@/lib/crossword";
import { generateWordSearch } from "@/lib/wordsearch";
import { ExtractedContent, GameSet, FlashCard } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 60;

interface KeywordEntry {
  word: string;
  clue: string;
  definition: string;
  category: string;
}

interface ClaudeAnalysis {
  topic: string;
  keywords: KeywordEntry[];
  flashcards: { term: string; definition: string; category: string }[];
}

async function analyzeWithClaude(content: ExtractedContent): Promise<ClaudeAnalysis> {
  const truncated = content.text.slice(0, 6000);

  const systemPrompt = `You are an educational content analyzer specializing in extracting structured data for kinesthetic learning games. 
You must respond ONLY with valid JSON, no markdown, no explanation.`;

  const userPrompt = `Analyze this educational material and extract structured data for learning games.

Material Title: ${content.title}
Content:
${truncated}

Return ONLY a JSON object with this exact structure:
{
  "topic": "concise topic name (max 5 words)",
  "keywords": [
    {
      "word": "SINGLEWORD",
      "clue": "A short crossword-style clue (under 12 words)",
      "definition": "Full definition for flashcards (1-2 sentences)",
      "category": "category name"
    }
  ],
  "flashcards": [
    {
      "term": "Term or concept",
      "definition": "Clear, educational definition",
      "category": "category"
    }
  ]
}

Rules:
- Extract 10-14 keywords (single words only, uppercase, 3-12 chars, no spaces)
- Generate 12-16 flashcards (can be multi-word terms)
- Keywords should be the most important technical/domain terms
- Clues should be concise crossword-style hints
- Definitions should be educational and accurate
- Return ONLY the JSON, nothing else`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "anthropic-version": "2023-06-01",
  };

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (apiKey) headers["x-api-key"] = apiKey;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 2000,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    }),
  });

  if (!response.ok) {
    const errBody = await response.text().catch(() => "");
    const status = response.status;
    if (status === 401) throw new Error("Invalid or missing Anthropic API key. Set ANTHROPIC_API_KEY in your environment.");
    if (status === 429) throw new Error("Anthropic API rate limit reached. Please wait a moment and try again.");
    if (status === 529) throw new Error("Anthropic API is temporarily overloaded. Please try again in a moment.");
    throw new Error(`Claude API error ${status}: ${errBody.slice(0, 200)}`);
  }

  const data = await response.json();
  const text = data.content?.[0]?.text || "{}";

  try {
    const clean = text.replace(/```json\n?|\n?```/g, "").trim();
    const parsed = JSON.parse(clean) as ClaudeAnalysis;

    // Validate and sanitise — ensure arrays exist
    if (!Array.isArray(parsed.keywords)) parsed.keywords = [];
    if (!Array.isArray(parsed.flashcards)) parsed.flashcards = [];
    if (!parsed.topic || typeof parsed.topic !== "string") parsed.topic = content.title || "Study Material";

    // Filter keywords to only valid single uppercase words 3-12 chars
    parsed.keywords = parsed.keywords.filter(
      (k) => k && typeof k.word === "string" && /^[A-Z]{3,12}$/.test(k.word.trim())
    ).map((k) => ({ ...k, word: k.word.trim().toUpperCase() }));

    return parsed;
  } catch {
    throw new Error("Failed to parse Claude's analysis response. Please try again.");
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const content: ExtractedContent = body.content;

    if (!content?.text) {
      return NextResponse.json({ error: "No content provided" }, { status: 400 });
    }

    if (content.text.trim().length < 50) {
      return NextResponse.json(
        { error: "The file contained too little text to generate games. Please try a richer document." },
        { status: 400 }
      );
    }

    const analysis = await analyzeWithClaude(content);

    if (analysis.keywords.length === 0) {
      return NextResponse.json(
        { error: "Claude couldn't extract keywords from this material. Try a more content-rich document." },
        { status: 422 }
      );
    }

    const crosswordEntries = analysis.keywords.map((k) => ({
      word: k.word,
      clue: k.clue,
    }));
    const crossword = generateCrossword(crosswordEntries);

    const wordSearchEntries = analysis.keywords.map((k) => ({
      word: k.word,
      clue: k.clue,
    }));
    const wordsearch = generateWordSearch(wordSearchEntries);

    const flashcards: FlashCard[] = analysis.flashcards.map((fc, i) => ({
      id: `fc-${i}`,
      term: fc.term,
      definition: fc.definition,
      category: fc.category,
    }));

    // Fallback: if no flashcards from Claude, derive from keywords
    const finalFlashcards: FlashCard[] = flashcards.length > 0
      ? flashcards
      : analysis.keywords.map((k, i) => ({
          id: `fc-${i}`,
          term: k.word,
          definition: k.definition || k.clue,
          category: k.category || "Term",
        }));

    const gameSet: GameSet = {
      crossword,
      flashcards: finalFlashcards,
      wordsearch,
      topic: analysis.topic,
      keywords: analysis.keywords.map((k) => k.word),
    };

    return NextResponse.json({ success: true, gameSet });
  } catch (error) {
    console.error("Generate error:", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
