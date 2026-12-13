'use client';

import React from 'react';

const SNOWFLAKES = [
  { left: '5%', size: 4, duration: '14s', delay: '0s' },
  { left: '14%', size: 5, duration: '18s', delay: '2s' },
  { left: '24%', size: 3, duration: '12s', delay: '4s' },
  { left: '35%', size: 5, duration: '16s', delay: '1s' },
  { left: '47%', size: 4, duration: '20s', delay: '6s' },
  { left: '58%', size: 5, duration: '15s', delay: '3s' },
  { left: '69%', size: 3, duration: '13s', delay: '7s' },
  { left: '79%', size: 5, duration: '19s', delay: '2.5s' },
  { left: '89%', size: 4, duration: '14s', delay: '5s' },
  { left: '96%', size: 5, duration: '17s', delay: '0.5s' },
];

const GOLD_PARTICLES = [
  { left: '16%', top: '28%', size: 5, duration: '5.5s', delay: '0s' },
  { left: '34%', top: '62%', size: 6, duration: '6.5s', delay: '1.2s' },
  { left: '52%', top: '24%', size: 4, duration: '4.8s', delay: '2.1s' },
  { left: '70%', top: '54%', size: 6, duration: '7s', delay: '0.7s' },
  { left: '85%', top: '36%', size: 5, duration: '5.8s', delay: '1.8s' },
];

export function WorkshopBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
    >
      {/* Full-bleed 3D Christmas Workshop Interior */}
      <img
        src="/workshop-bg.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-center scale-[1.02]"
      />

      {/* Atmospheric vignette & readability scrim */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 65% 42%, rgba(16,45,37,0.22) 0%, rgba(11,32,26,0.58) 55%, rgba(6,18,14,0.86) 100%)',
        }}
      />

      {/* Subtle snowfall */}
      {SNOWFLAKES.map((flake, i) => (
        <span
          key={i}
          className="absolute -top-4 rounded-full bg-[#FDFCF8]/75 animate-snowfall"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          }}
        />
      ))}

      {/* Warm golden bokeh dust particles */}
      {GOLD_PARTICLES.map((p, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-[#D8AC60]/70 animate-float-gold blur-[0.5px]"
          style={{
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDuration: p.duration,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
}
