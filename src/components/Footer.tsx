'use client';

import React from 'react';

export function Footer() {
  return (
    <footer className="relative z-10 mt-auto border-t border-[#D8AC60]/20 bg-[#0B201A]/80 py-6 px-4 text-center">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 sm:flex-row text-xs text-[#A7BBA8]">
        <p className="font-serif text-sm text-[#FFF7E9]">
          ELF COUNCIL <span className="text-[#D8AC60]">•</span> Three Elves. Three Opinions. One Santa.
        </p>
        <p>Built for the AI Sprouts Winter Hackathon</p>
      </div>
    </footer>
  );
}
