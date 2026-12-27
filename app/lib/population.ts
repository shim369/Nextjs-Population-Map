import { PrefecturesData } from '../../types';
import { DEFAULT_STATS_DATA_ID, fetchEstatPopulation } from './estat';
import { buildSampleData } from './sample';

export type DataSource = 'e-stat' | 'sample';

export interface PopulationResult {
  source: DataSource;
  data: PrefecturesData[];
  error?: string;
}

/**
 * 人口データを読み込む。
 * ESTAT_APP_ID があれば e-Stat から取り、無いときや失敗したときは仮のデータを返す（画面にその旨を出す）
 */
export const loadPopulation = async (): Promise<PopulationResult> => {
  const appId = process.env.ESTAT_APP_ID;
  if (!appId) return { source: 'sample', data: buildSampleData() };
  try {
    const data = await fetchEstatPopulation(appId, process.env.ESTAT_STATS_DATA_ID || DEFAULT_STATS_DATA_ID);
    return { source: 'e-stat', data };
  } catch (e) {
    console.error(e);
    return { source: 'sample', data: buildSampleData(), error: e instanceof Error ? e.message : String(e) };
  }
};
