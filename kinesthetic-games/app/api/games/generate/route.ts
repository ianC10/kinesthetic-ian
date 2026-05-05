// app/api/games/generate/route.ts
import { NextResponse } from 'next/server';
import { generateWordSearch } from '@/lib/wordsearch';
import { generateCrossword } from '@/lib/crossword';

export async function POST(req: Request) {
  try {
    const { type, wordClues } = await req.json(); // Expected: { type: 'wordsearch' | 'crossword', wordClues: [...] }
    
    let gameData;
    if (type === 'wordsearch') {
      gameData = generateWordSearch(wordClues);
    } else {
      gameData = generateCrossword(wordClues);
    }
    
    return NextResponse.json(gameData);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to generate game' }, { status: 500 });
  }
}