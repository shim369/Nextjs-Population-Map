'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import styles from '../page.module.css';
import { PrefecturesData } from '../../types';
import { PrefecturePicker } from './PrefecturePicker';
import { ChartCard } from './ChartCard';
import { YearScrubber } from './YearScrubber';
import { colorFor, formatPeople, maxTotal, valueAt, yearRange as getYearRange } from '../lib/series';
import type { DataSource } from '../lib/population';

// 3D地図はブラウザだけで描く（WebGL）
const TerrainScene = dynamic(() => import('./TerrainScene'), { ssr: false });

const DEFAULT_SELECTION = [13, 27, 5]; // 東京・大阪・秋田

interface ExplorerProps {
  data: PrefecturesData[];
  source: DataSource;
  error?: string;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const yearFromProgress = (p: number, range: [number, number]) => range[0] + (range[1] - range[0]) * clamp01(p / 0.9);

export default function Explorer({ data, source, error }: ExplorerProps) {
  const range = useMemo(() => getYearRange(data), [data]);
  const max = useMemo(() => maxTotal(data), [data]);
  const available = useMemo(() => data.map((d) => d.prefCode), [data]);
  const [selected, setSelected] = useState<number[]>(() => DEFAULT_SELECTION.filter((c) => available.includes(c)));
  const [progress, setProgress] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const progressRef = useRef(0);
  const scrollyRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const titleRef = useRef<HTMLHeadingElement>(null);
  const yearBoxRef = useRef<HTMLDivElement>(null);

  // スクロール量 → 進み具合（0〜1）
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = scrollyRef.current;
      if (!el) return;
      const total = el.offsetHeight - window.innerHeight;
      const p = total > 0 ? clamp01(-el.getBoundingClientRect().top / total) : 0;
      progressRef.current = p;
      setProgress((prev) => (Math.abs(prev - p) > 0.002 ? p : prev));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const year = yearFromProgress(progress, range);
  const shownYear = Math.round(year);

  const nationTotal = useMemo(
    () => data.reduce((sum, d) => sum + valueAt(d.populationData.total, year), 0),
    [data, year]
  );
  const largest = useMemo(() => {
    let best: PrefecturesData | undefined;
    let bestV = -1;
    data.forEach((d) => {
      const v = valueAt(d.populationData.total, year);
      if (v > bestV) {
        bestV = v;
        best = d;
      }
    });
    return best ? { name: best.prefName, value: bestV } : undefined;
  }, [data, year]);

  const toggle = useCallback((code: number) => {
    setSelected((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));
  }, []);

  const jumpToYear = useCallback(
    (y: number) => {
      const el = scrollyRef.current;
      if (!el) return;
      const total = el.offsetHeight - window.innerHeight;
      const p = ((y - range[0]) / (range[1] - range[0])) * 0.9;
      window.scrollTo({ top: el.offsetTop + total * p, behavior: 'smooth' });
    },
    [range]
  );

  return (
    <>
      <div ref={scrollyRef} className={styles.scrolly}>
        <div className={styles.stage}>
          <div className={styles.canvasWrap}>
            <TerrainScene
              data={data}
              selected={selected}
              progressRef={progressRef}
              yearRange={range}
              maxValue={max}
              labelRefs={labelRefs}
              titleRef={titleRef}
              yearBoxRef={yearBoxRef}
            />
            <div className={styles.labels} aria-hidden="true">
              {selected.map((code) => {
                const d = data.find((x) => x.prefCode === code);
                if (!d) return null;
                const color = colorFor(selected, code);
                return (
                  <div
                    key={code}
                    ref={(el) => {
                      labelRefs.current[code] = el;
                    }}
                    className={styles.label}
                    style={{ '--c': color } as React.CSSProperties}
                  >
                    <span className={styles.labelName}>{d.prefName}</span>
                    <span className={styles.labelValue}>{formatPeople(valueAt(d.populationData.total, year))}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <header className={styles.header}>
            <a className={styles.brand} href="#top">
              JINKO<span>3D</span>
            </a>
            <span className={styles.brandSub}>
              日本の人口 {range[0]} — {range[1]}
            </span>
            <nav className={styles.nav}>
              <a href="#top">地図</a>
              <a href="#compare">比較</a>
              <a href="#about">データについて</a>
            </nav>
          </header>

          <div className={styles.hero} style={{ opacity: clamp01(1 - progress * 5), pointerEvents: progress > 0.2 ? 'none' : undefined }}>
            <p className={styles.eyebrow}>POPULATION TERRAIN</p>
            <h1 ref={titleRef} className={styles.title}>
              人口は、
              <br />
              地形になる。
            </h1>
            <p className={styles.lead}>
              47都道府県の人口を柱の高さにしました。
              <br />
              スクロールすると{range[0]}年から{range[1]}年へ、柱が伸び縮みします。
            </p>
          </div>

          <div ref={yearBoxRef} className={styles.yearBox} aria-live="polite">
            <p className={styles.year}>{shownYear}</p>
            <p className={styles.yearSub}>全国 {formatPeople(nationTotal)}</p>
            {largest && (
              <p className={styles.yearNote}>
                いちばん多いのは{largest.name}（{formatPeople(largest.value)}）
              </p>
            )}
          </div>

          <YearScrubber range={range} year={year} onJump={jumpToYear} />

          {/* 地図を隠さないよう、選択は必要なときだけ開く */}
          <div className={styles.dock}>
            <button
              type="button"
              className={styles.dockButton}
              onClick={() => setDrawerOpen((v) => !v)}
              aria-expanded={drawerOpen}
            >
              都道府県を選ぶ<span>{selected.length}</span>
            </button>
            <ul className={styles.dockList}>
              {selected.map((code) => {
                const d = data.find((x) => x.prefCode === code);
                if (!d) return null;
                return (
                  <li key={code} style={{ '--c': colorFor(selected, code) } as React.CSSProperties}>
                    {d.prefName}
                  </li>
                );
              })}
            </ul>
            <a className={styles.dockLink} href="#compare">
              グラフで比べる ↓
            </a>
          </div>

          {drawerOpen && (
            <PrefecturePicker
              variant="drawer"
              available={available}
              selected={selected}
              onToggle={toggle}
              onClear={() => setSelected([])}
              onClose={() => setDrawerOpen(false)}
            />
          )}

          {source === 'sample' && (
            <p className={styles.sampleBadge} role="status">
              サンプルデータを表示中{error ? '（e-Statから取得できませんでした）' : ''}
            </p>
          )}
        </div>
      </div>

      <section id="compare" className={styles.compare} aria-labelledby="compare-title">
        <h2 id="compare-title" className={styles.compareTitle}>
          選んだ都道府県を比べる
        </h2>
        <p className={styles.compareLead}>
          {range[0]}年から{range[1]}年までの推移です。ここで選び直すと、上の3D地図の色も変わります。
        </p>
        <div className={styles.compareGrid}>
          <PrefecturePicker
            available={available}
            selected={selected}
            onToggle={toggle}
            onClear={() => setSelected([])}
          />
          <ChartCard data={data} selected={selected} year={range[1]} />
        </div>
      </section>

      <footer id="about" className={styles.footer}>
        <h2>データについて</h2>
        <p>
          人口は総務省「国勢調査」の時系列データ（年齢3区分別・都道府県別、5年ごと）を、政府統計の総合窓口（e-Stat）のAPIで取得しています。
          5年の間の年は前後の調査年の値をつないで表示しています。
        </p>
        <p className={styles.credit}>
          このサービスは、政府統計総合窓口(e-Stat)のAPI機能を使用していますが、サービスの内容は国によって保証されたものではありません。
        </p>
        <p className={styles.credit}>
          出典：
          <a href="https://www.e-stat.go.jp/" target="_blank" rel="noopener noreferrer">
            政府統計の総合窓口（e-Stat）
          </a>
        </p>
      </footer>
    </>
  );
}
