import { describe, expect, test } from 'vitest';
import { EstatResponse, parseEstatResponse } from './estat';

// e-Stat API 3.0 の getStatsData の応答を小さくしたもの
const fixture: EstatResponse = {
  GET_STATS_DATA: {
    RESULT: { STATUS: 0, ERROR_MSG: '正常に終了しました。' },
    STATISTICAL_DATA: {
      CLASS_INF: {
        CLASS_OBJ: [
          {
            '@id': 'tab',
            '@name': '表章項目',
            CLASS: [
              { '@code': '020', '@name': '実数', '@unit': '人' },
              { '@code': '120', '@name': '割合', '@unit': '％' },
            ],
          },
          {
            '@id': 'cat01',
            '@name': '年齢３区分_時系列',
            CLASS: [
              { '@code': '100', '@name': '総数' },
              { '@code': '110', '@name': '0～14歳' },
              { '@code': '120', '@name': '15～64歳' },
              { '@code': '130', '@name': '65歳以上' },
            ],
          },
          {
            '@id': 'area',
            '@name': '地域_時系列',
            CLASS: [
              { '@code': '00000', '@name': '全国' },
              { '@code': '05000', '@name': '秋田県' },
              { '@code': '13000', '@name': '東京都' },
            ],
          },
          {
            '@id': 'time',
            '@name': '時間軸（調査年）',
            CLASS: [
              { '@code': '1960000000', '@name': '1960年' },
              { '@code': '2020000000', '@name': '2020年' },
              { '@code': '2020000001', '@name': '2020年_不詳補完値' },
            ],
          },
        ],
      },
      DATA_INF: {
        VALUE: [
          { '@tab': '020', '@cat01': '100', '@area': '13000', '@time': '2020000000', $: '14047594' },
          { '@tab': '020', '@cat01': '100', '@area': '13000', '@time': '1960000000', $: '9683802' },
          { '@tab': '020', '@cat01': '130', '@area': '13000', '@time': '2020000000', $: '3005516' },
          { '@tab': '020', '@cat01': '100', '@area': '05000', '@time': '2020000000', $: '959502' },
          { '@tab': '020', '@cat01': '100', '@area': '05000', '@time': '2020000001', $: '999999' },
          { '@tab': '120', '@cat01': '130', '@area': '05000', '@time': '2020000000', $: '37.5' },
          { '@tab': '020', '@cat01': '100', '@area': '00000', '@time': '2020000000', $: '126146099' },
          { '@tab': '020', '@cat01': '110', '@area': '05000', '@time': '2020000000', $: '-' },
        ],
      },
    },
  },
};

describe('parseEstatResponse', () => {
  test('都道府県ごと・年齢区分ごとの時系列に変換する', () => {
    const data = parseEstatResponse(fixture);
    expect(data.map((d) => d.prefName)).toEqual(['秋田県', '東京都']);
    const tokyo = data.find((d) => d.prefCode === 13)!;
    expect(tokyo.populationData.total).toEqual([
      { year: 1960, value: 9683802 },
      { year: 2020, value: 14047594 },
    ]);
    expect(tokyo.populationData.elderly).toEqual([{ year: 2020, value: 3005516 }]);
  });

  test('割合・不詳補完値・数値でない値・全国は使わない', () => {
    const akita = parseEstatResponse(fixture).find((d) => d.prefCode === 5)!;
    expect(akita.populationData.total).toEqual([{ year: 2020, value: 959502 }]);
    expect(akita.populationData.elderly).toEqual([]);
    expect(akita.populationData.youth).toEqual([]);
  });

  test('エラーの応答なら例外を投げる', () => {
    expect(() =>
      parseEstatResponse({ GET_STATS_DATA: { RESULT: { STATUS: 100, ERROR_MSG: '認証に失敗しました。' } } })
    ).toThrow('認証に失敗しました');
  });
});
