'use client';

import React from 'react';
import styles from '../page.module.css';

interface YearScrubberProps {
  range: [number, number];
  year: number;
  onJump: (year: number) => void;
}

export const YearScrubber: React.FC<YearScrubberProps> = ({ range, year, onJump }) => {
  const [from, to] = range;
  const ticks: number[] = [];
  for (let y = from; y <= to; y += 5) ticks.push(y);
  const pos = (y: number) => ((y - from) / (to - from)) * 100;

  return (
    <nav className={styles.scrubber} aria-label="年を選ぶ">
      <div className={styles.scrubTrack}>
        <div className={styles.scrubFill} style={{ height: `${pos(year)}%` }} />
        {ticks.map((y) => {
          const major = y % 20 === 0 || y === to;
          return (
            <button
              key={y}
              type="button"
              className={`${styles.tick} ${major ? styles.tickMajor : ''}`}
              style={{ top: `${pos(y)}%` }}
              onClick={() => onJump(y)}
              aria-label={`${y}年へ移動`}
            >
              {major && <span>{y}</span>}
            </button>
          );
        })}
        <div className={styles.scrubDot} style={{ top: `${pos(year)}%` }} />
      </div>
      <p className={styles.scrollHint}>
        SCROLL
        <br />↓
      </p>
    </nav>
  );
};
