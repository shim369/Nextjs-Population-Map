// YouthPopulationChart.tsx
import React from 'react';
import CommonChart from './CommonChart';
import { ChartProps, PrefecturesData, PopulationData } from '../../types';

const YouthPopulationChart: React.FC<ChartProps> = ({ data, selectedPrefectures }) => {
  const title = '年少人口データグラフ';

  const prefecturesData: PrefecturesData[] = data.map((populationData: PopulationData) => {

    return {
      prefCode: 1,
      prefName: 'ExamplePrefecture',
      year: [populationData],
    };
  });

  // selectedPrefecturesをstring[]に変換
  const stringSelectedPrefectures = selectedPrefectures.map(String);

  return (
    <div>
      <CommonChart data={prefecturesData} selectedPrefectures={stringSelectedPrefectures} title={title} />
    </div>
  );
};

export default YouthPopulationChart;
