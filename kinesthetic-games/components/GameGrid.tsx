// components/GameGrid.tsx
'use client';
import React from 'react';

export const GameGrid = ({ grid }: { grid: (string | { letter: string, isBlack: boolean })[][] }) => {
  return (
    <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${grid.length}, minmax(0, 1fr))` }}>
      {grid.map((row, rIdx) =>
        row.map((cell, cIdx) => {
          const isBlack = typeof cell === 'object' && cell.isBlack;
          const letter = typeof cell === 'string' ? cell : cell.letter;

          return (
            <div
              key={`${rIdx}-${cIdx}`}
              className={`aspect-square flex items-center justify-center border ${
                isBlack ? 'bg-black' : 'bg-white'
              }`}
            >
              <input
                className="w-full h-full text-center uppercase"
                disabled={isBlack}
                maxLength={1}
                defaultValue={letter && !isBlack ? letter : ''}
              />
            </div>
          );
        })
      )}
    </div>
  );
};