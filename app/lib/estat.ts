// e-Stat（政府統計の総合窓口）API から都道府県別・年齢3区分の人口を取得する
// 使う統計表：国勢調査 時系列データ「年齢（3区分）別人口及び年齢別割合 － 全国，都道府県（大正9年～令和2年）」
// 統計表ID 0003410383（5年ごと、1920〜2020年）

import { PrefecturesData, PopulationData } from '../../types';
import { PREFECTURES } from './prefectures';

export const DEFAULT_STATS_DATA_ID = '0003410383';
const ENDPOINT = 'https://api.e-stat.go.jp/rest/3.0/app/json/getStatsData';

type EstatClass = { '@code': string; '@name': string; '@unit'?: string };
type EstatClassObj = { '@id': string; '@name': string; CLASS: EstatClass | EstatClass[] };
type EstatValue = { [key: string]: string };

export interface EstatResponse {
  GET_STATS_DATA: {
    RESULT: { STATUS: number; ERROR_MSG: string };
    STATISTICAL_DATA?: {
      RESULT_INF?: { NEXT_KEY?: number | string };
      CLASS_INF: { CLASS_OBJ: EstatClassObj | EstatClassObj[] };
      DATA_INF: { VALUE: EstatValue | EstatValue[] };
    };
  };
}

type AgeKey = keyof PrefecturesData['populationData'];

const asArray = <T,>(v: T | T[] | undefined): T[] => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

const ageKeyOf = (name: string): AgeKey | null => {
  const n = name.replace(/\s/g, '');
  if (n.includes('総数')) return 'total';
  if (n.includes('65')) return 'elderly';
  if (/^15/.test(n)) return 'workingAge';
  if (/^0/.test(n)) return 'youth';
  return null;
};

/** getStatsData の JSON を、画面で使う形（都道府県ごとの時系列）に変換する */
export const parseEstatResponse = (json: EstatResponse | EstatResponse[]): PrefecturesData[] => {
  const pages = asArray(json);
  const first = pages[0]?.GET_STATS_DATA;
  if (!first) throw new Error('e-Stat の応答が空です');
  if (first.RESULT.STATUS !== 0 && first.RESULT.STATUS !== 1) {
    throw new Error(`e-Stat エラー（${first.RESULT.STATUS}）：${first.RESULT.ERROR_MSG}`);
  }
  const sd = first.STATISTICAL_DATA;
  if (!sd) throw new Error('e-Stat の応答に統計データがありません');

  const objs = asArray(sd.CLASS_INF.CLASS_OBJ);
  const classesOf = (o: EstatClassObj) => asArray(o.CLASS);
  const findObj = (test: (names: string[]) => boolean) =>
    objs.find((o) => test(classesOf(o).map((c) => c['@name'])));

  const tabObj = findObj((ns) => ns.includes('実数'));
  const ageObj = findObj((ns) => ns.some((n) => n.includes('65歳以上')));
  const areaObj = findObj((ns) => ns.some((n) => PREFECTURES.some((p) => p.name === n)));
  const timeObj = findObj((ns) => ns.some((n) => /^\d{4}年$/.test(n)));
  if (!ageObj || !areaObj || !timeObj) throw new Error('e-Stat の表の形が想定と違います');

  const tabCode = tabObj ? classesOf(tabObj).find((c) => c['@name'] === '実数')?.['@code'] : undefined;
  const ageByCode = new Map<string, AgeKey>();
  classesOf(ageObj).forEach((c) => {
    const k = ageKeyOf(c['@name']);
    if (k) ageByCode.set(c['@code'], k);
  });
  // 年は「1960年」のような純粋な調査年だけを使う（「不詳補完値」は使わない）
  const yearByCode = new Map<string, number>();
  classesOf(timeObj).forEach((c) => {
    const m = c['@name'].match(/^(\d{4})年$/);
    if (m) yearByCode.set(c['@code'], Number(m[1]));
  });
  const prefByCode = new Map<string, number>();
  classesOf(areaObj).forEach((c) => {
    const byName = PREFECTURES.find((p) => p.name === c['@name']);
    const byCode = Number(c['@code'].slice(0, 2));
    const code = byName ? byName.code : byCode;
    if (code >= 1 && code <= 47) prefByCode.set(c['@code'], code);
  });

  const key = (id: string) => `@${id}`;
  const store = new Map<number, Record<AgeKey, Map<number, number>>>();
  for (const page of pages) {
    const values = asArray(page.GET_STATS_DATA.STATISTICAL_DATA?.DATA_INF.VALUE);
    for (const v of values) {
      if (tabObj && tabCode && v[key(tabObj['@id'])] !== tabCode) continue;
      const age = ageByCode.get(v[key(ageObj['@id'])]);
      const year = yearByCode.get(v[key(timeObj['@id'])]);
      const pref = prefByCode.get(v[key(areaObj['@id'])]);
      const num = Number(String(v['$']).replace(/,/g, ''));
      if (!age || !year || !pref || !Number.isFinite(num)) continue;
      if (!store.has(pref)) {
        store.set(pref, { total: new Map(), youth: new Map(), workingAge: new Map(), elderly: new Map() });
      }
      store.get(pref)![age].set(year, num);
    }
  }

  const toSeries = (m: Map<number, number>): PopulationData[] =>
    Array.from(m.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([year, value]) => ({ year, value }));

  return PREFECTURES.filter((p) => store.has(p.code)).map((p) => {
    const s = store.get(p.code)!;
    return {
      prefCode: p.code,
      prefName: p.name,
      populationData: {
        total: toSeries(s.total),
        youth: toSeries(s.youth),
        workingAge: toSeries(s.workingAge),
        elderly: toSeries(s.elderly),
      },
    };
  });
};

/** e-Stat から人口データを取る。appId はサーバー側だけで使う */
export const fetchEstatPopulation = async (appId: string, statsDataId = DEFAULT_STATS_DATA_ID): Promise<PrefecturesData[]> => {
  const pages: EstatResponse[] = [];
  let start: string | undefined;
  for (let i = 0; i < 5; i++) {
    const params = new URLSearchParams({ appId, statsDataId, metaGetFlg: 'Y', cntGetFlg: 'N', sectionHeaderFlg: '1' });
    if (start) params.set('startPosition', start);
    const res = await fetch(`${ENDPOINT}?${params.toString()}`, { next: { revalidate: 60 * 60 * 24 } });
    if (!res.ok) throw new Error(`e-Stat への接続に失敗しました（HTTP ${res.status}）`);
    const json = (await res.json()) as EstatResponse;
    pages.push(json);
    const next = json.GET_STATS_DATA.STATISTICAL_DATA?.RESULT_INF?.NEXT_KEY;
    if (!next) break;
    start = String(next);
  }
  const data = parseEstatResponse(pages);
  if (data.length === 0) throw new Error('e-Stat から都道府県のデータが取れませんでした');
  return data;
};
