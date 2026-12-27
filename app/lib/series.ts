import { PopulationData, PrefecturesData } from '../../types';

export type ChartType = keyof PrefecturesData['populationData'];

export const CHART_TABS: { type: ChartType; label: string }[] = [
  { type: 'total', label: '総人口' },
  { type: 'youth', label: '年少人口' },
  { type: 'workingAge', label: '生産年齢人口' },
  { type: 'elderly', label: '老年人口' },
];

// 選んだ県に順番に割り当てる色（3D地図・ラベル・グラフで共通）
export const PALETTE = ['#ff5ad9', '#46e6ff', '#ffc94f', '#7dff9a', '#ff8a5c', '#a98bff', '#ffffff', '#5aa0ff'];

export const colorFor = (selected: number[], prefCode: number): string | undefined => {
  const i = selected.indexOf(prefCode);
  return i < 0 ? undefined : PALETTE[i % PALETTE.length];
};

/** 5年ごとのデータから、間の年の値を直線で補う */
export const valueAt = (series: PopulationData[], year: number): number => {
  if (series.length === 0) return 0;
  if (year <= series[0].year) return series[0].value;
  for (let i = 1; i < series.length; i++) {
    const a = series[i - 1];
    const b = series[i];
    if (year <= b.year) return a.value + ((b.value - a.value) * (year - a.year)) / (b.year - a.year);
  }
  return series[series.length - 1].value;
};

export const yearRange = (data: PrefecturesData[]): [number, number] => {
  const years = data.flatMap((d) => d.populationData.total.map((p) => p.year));
  if (years.length === 0) return [1920, 2020];
  return [Math.min(...years), Math.max(...years)];
};

export const maxTotal = (data: PrefecturesData[]): number =>
  Math.max(1, ...data.flatMap((d) => d.populationData.total.map((p) => p.value)));

/** 人数を「1,405万人」「1億2,615万人」の形にする */
export const formatPeople = (n: number): string => {
  const man = Math.round(n / 10000);
  if (man >= 10000) {
    const oku = Math.floor(man / 10000);
    const rest = man % 10000;
    return `${oku}億${rest.toLocaleString('ja-JP')}万人`;
  }
  return `${man.toLocaleString('ja-JP')}万人`;
};
