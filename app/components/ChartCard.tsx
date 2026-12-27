'use client';

import React, { useMemo, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  Tooltip,
  LineElement,
  PointElement,
  Plugin,
  ChartOptions,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import styles from '../page.module.css';
import { PrefecturesData } from '../../types';
import { CHART_TABS, ChartType, colorFor } from '../lib/series';

ChartJS.register(CategoryScale, LinearScale, Tooltip, LineElement, PointElement);

// いま表示している年に縦線を引くプラグイン
const yearMarker: Plugin<'line'> = {
  id: 'yearMarker',
  afterDatasetsDraw(chart, _args, opts: { index?: number }) {
    const { ctx, chartArea, scales } = chart;
    if (opts.index === undefined || !scales.x) return;
    const x = scales.x.getPixelForValue(opts.index);
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, chartArea.top);
    ctx.lineTo(x, chartArea.bottom);
    ctx.stroke();
    ctx.restore();
  },
};

interface ChartCardProps {
  data: PrefecturesData[];
  selected: number[];
  year: number;
}

export const ChartCard: React.FC<ChartCardProps> = ({ data, selected, year }) => {
  const [type, setType] = useState<ChartType>('total');
  const years = useMemo(() => data[0]?.populationData.total.map((p) => p.year) ?? [], [data]);
  const yearIndex = useMemo(() => {
    if (years.length < 2) return 0;
    const step = years[1] - years[0];
    return Math.min(years.length - 1, Math.max(0, (year - years[0]) / step));
  }, [years, year]);

  const chartData = useMemo(
    () => ({
      labels: years.map(String),
      datasets: selected
        .map((code) => data.find((d) => d.prefCode === code))
        .filter((d): d is PrefecturesData => !!d)
        .map((d) => {
          const color = colorFor(selected, d.prefCode) ?? '#fff';
          return {
            label: d.prefName,
            data: d.populationData[type].map((p) => Math.round(p.value / 10000)),
            borderColor: color,
            backgroundColor: color,
            borderWidth: 2,
            pointRadius: 0,
            pointHoverRadius: 4,
            tension: 0.3,
          };
        }),
    }),
    [data, selected, type, years]
  );

  const options = useMemo(
    () =>
      ({
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (c) => `${c.dataset.label}：${Number(c.raw).toLocaleString('ja-JP')}万人` } },
          yearMarker: { index: yearIndex },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: 'rgba(190,200,235,0.6)', maxTicksLimit: 6, maxRotation: 0 },
          },
          y: {
            grid: { color: 'rgba(255,255,255,0.07)' },
            ticks: { color: 'rgba(190,200,235,0.6)', callback: (v) => `${Number(v).toLocaleString('ja-JP')}` },
            title: { display: true, text: '万人', color: 'rgba(190,200,235,0.6)' },
          },
        },
      }) as ChartOptions<'line'> & { plugins: { yearMarker: { index: number } } },
    [yearIndex]
  );

  return (
    <section className={`${styles.panel} ${styles.chartCard}`} aria-label="選んだ都道府県の人口の推移">
      <div className={styles.chartHead}>
        <div className={styles.tabs} role="tablist">
          {CHART_TABS.map((t) => (
            <button
              key={t.type}
              type="button"
              role="tab"
              aria-selected={type === t.type}
              className={`${styles.tab} ${type === t.type ? styles.tabOn : ''}`}
              onClick={() => setType(t.type)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <ul className={styles.legend}>
          {selected.map((code) => {
            const d = data.find((x) => x.prefCode === code);
            if (!d) return null;
            return (
              <li key={code}>
                <i style={{ background: colorFor(selected, code) }} />
                {d.prefName}
              </li>
            );
          })}
        </ul>
      </div>
      <div className={styles.chartBody}>
        {selected.length === 0 ? (
          <p className={styles.empty}>左のリストから都道府県を選ぶと、ここに推移が出ます。</p>
        ) : (
          <Line data-testid="line" data={chartData} options={options} plugins={[yearMarker]} updateMode="none" />
        )}
      </div>
    </section>
  );
};
