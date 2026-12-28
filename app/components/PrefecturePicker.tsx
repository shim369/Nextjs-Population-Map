'use client';

import React, { useMemo, useState } from 'react';
import styles from '../page.module.css';
import { PREFECTURES, REGIONS } from '../lib/prefectures';
import { colorFor } from '../lib/series';

interface PrefecturePickerProps {
  available: number[];
  selected: number[];
  onToggle: (prefCode: number) => void;
  onClear: () => void;
  /** drawer：地図の上に開く引き出し / inline：比較セクションの中に置く */
  variant?: 'drawer' | 'inline';
  onClose?: () => void;
}

export const PrefecturePicker: React.FC<PrefecturePickerProps> = ({
  available,
  selected,
  onToggle,
  onClear,
  variant = 'inline',
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const list = useMemo(
    () =>
      PREFECTURES.filter((p) => available.includes(p.code)).filter(
        (p) => !query || p.name.includes(query) || p.shortName.includes(query)
      ),
    [available, query]
  );

  return (
    <section
      className={`${styles.panel} ${styles.picker} ${variant === 'drawer' ? styles.drawer : styles.pickerInline}`}
      aria-label="都道府県を選ぶ"
    >
      <div className={styles.pickerBody}>
        <div className={styles.pickerHead}>
          <h2>都道府県を選ぶ</h2>
          <span className={styles.count}>
            {selected.length} / {available.length}
          </span>
          {onClose && (
            <button type="button" className={styles.close} onClick={onClose} aria-label="閉じる">
              ×
            </button>
          )}
        </div>
        <input
          className={styles.search}
          type="search"
          placeholder="名前で探す"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="都道府県を名前で探す"
        />
        <div className={styles.regions}>
          {REGIONS.map((region) => {
            const prefs = list.filter((p) => p.region === region);
            if (prefs.length === 0) return null;
            return (
              <div key={region} className={styles.region}>
                <h3>{region}</h3>
                <ul>
                  {prefs.map((p) => {
                    const color = colorFor(selected, p.code);
                    return (
                      <li key={p.code}>
                        <button
                          type="button"
                          className={`${styles.chip} ${color ? styles.chipOn : ''}`}
                          style={color ? ({ '--chip': color } as React.CSSProperties) : undefined}
                          aria-pressed={!!color}
                          onClick={() => onToggle(p.code)}
                          name={p.name}
                        >
                          {p.shortName}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
        {selected.length > 0 && (
          <button type="button" className={styles.clear} onClick={onClear}>
            選択をすべて外す
          </button>
        )}
      </div>
    </section>
  );
};
