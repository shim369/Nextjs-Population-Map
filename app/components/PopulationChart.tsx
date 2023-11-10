import React from 'react';
import CommonChart from './CommonChart';
import { ChartProps, PrefecturesData, PopulationData, } from '../../types';

const PopulationChart: React.FC<ChartProps> = ({ data, selectedPrefectures }) => {
  const title = '総人口データグラフ';

  const prefecturesData: PrefecturesData[] = data.map((populationData: PopulationData) => {
    return {
      prefCode: populationData.prefCode,
      prefName: populationData.prefName,
      year: [populationData],
    };
  });
  

  const stringSelectedPrefectures = selectedPrefectures.map(String);

  return (
    <div>
      <CommonChart data={prefecturesData} selectedPrefectures={stringSelectedPrefectures} title={title} />
    </div>
  );
};

export default PopulationChart;
