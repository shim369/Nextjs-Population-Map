// e-Stat の appId が無いとき（ローカル開発など）に使う「仮のデータ」
// 2020年の人口だけ実際に近い値にして、ほかの年は形が分かる程度にそれらしく作っている。画面には「サンプル」と表示する

import { PrefecturesData } from '../../types';
import { PREFECTURES } from './prefectures';

// [2020年の人口（万人）, 1960年÷2020年の比]
const BASE: Record<number, [number, number]> = {
  1: [522.5, 1.0], 2: [123.8, 1.15], 3: [121.1, 1.18], 4: [230.2, 0.76], 5: [96.0, 1.4], 6: [106.8, 1.25],
  7: [183.3, 1.13], 8: [286.7, 0.71], 9: [193.3, 0.79], 10: [193.9, 0.82], 11: [734.5, 0.33], 12: [628.4, 0.37],
  13: [1404.8, 0.69], 14: [923.7, 0.37], 15: [220.1, 1.12], 16: [103.5, 0.99], 17: [113.3, 0.86], 18: [76.7, 0.98],
  19: [81.0, 0.97], 20: [204.8, 0.97], 21: [197.9, 0.89], 22: [363.3, 0.76], 23: [754.2, 0.56], 24: [177.0, 0.84],
  25: [141.4, 0.59], 26: [257.8, 0.77], 27: [883.8, 0.62], 28: [546.5, 0.72], 29: [132.4, 0.59], 30: [92.3, 1.08],
  31: [55.3, 1.07], 32: [67.1, 1.31], 33: [188.8, 0.89], 34: [280.0, 0.78], 35: [134.2, 1.2], 36: [72.0, 1.17],
  37: [95.0, 0.97], 38: [133.5, 1.12], 39: [69.2, 1.24], 40: [513.5, 0.78], 41: [81.1, 1.16], 42: [131.2, 1.34],
  43: [173.8, 1.07], 44: [112.4, 1.1], 45: [107.0, 1.05], 46: [158.8, 1.24], 47: [146.7, 0.6],
};

export const SAMPLE_YEARS = Array.from({ length: 21 }, (_, i) => 1920 + i * 5);

const interp = (x: number, xs: number[], ys: number[]) => {
  if (x <= xs[0]) return ys[0];
  for (let i = 1; i < xs.length; i++) {
    if (x <= xs[i]) {
      const t = (x - xs[i - 1]) / (xs[i] - xs[i - 1]);
      return ys[i - 1] + (ys[i] - ys[i - 1]) * t;
    }
  }
  return ys[ys.length - 1];
};

export const buildSampleData = (): PrefecturesData[] =>
  PREFECTURES.map((p) => {
    const [p2020, r60] = BASE[p.code];
    const rural = Math.max(0, Math.min(1, (r60 - 0.6) / 0.8));
    const anchors = [1920, 1945, 1960, 1980, 2000, 2010, 2020];
    const ratios = [r60 * 0.62, r60 * 0.82, r60, 1 + (r60 - 1) * 0.45, 1 + (r60 - 1) * 0.12, 1 + (r60 - 1) * 0.04, 1];
    const total = SAMPLE_YEARS.map((year) => ({ year, value: Math.round(p2020 * 10000 * interp(year, anchors, ratios)) }));
    const shares = (year: number) => {
      const youth = interp(year, [1920, 1960, 1990, 2020], [0.365, 0.3, 0.19, 0.12]);
      const elderly = interp(year, [1920, 1960, 1990, 2020], [0.053, 0.055 + 0.02 * rural, 0.11 + 0.04 * rural, 0.23 + 0.11 * rural]);
      return { youth, elderly, working: 1 - youth - elderly };
    };
    return {
      prefCode: p.code,
      prefName: p.name,
      populationData: {
        total,
        youth: total.map(({ year, value }) => ({ year, value: Math.round(value * shares(year).youth) })),
        workingAge: total.map(({ year, value }) => ({ year, value: Math.round(value * shares(year).working) })),
        elderly: total.map(({ year, value }) => ({ year, value: Math.round(value * shares(year).elderly) })),
      },
    };
  });
