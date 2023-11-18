import React, { useEffect, useRef } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, Title, Tooltip, Legend, LineElement, PointElement } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { PrefecturesData, PopulationData } from '../../types';
import styles from '../page.module.css';
ChartJS.register(CategoryScale, LinearScale, Title, Tooltip, Legend, LineElement, PointElement);

interface CombinedPopulationChartProps {
  data: PrefecturesData[] | null;
  selectedPrefectures: number[];
  chartType: 'total' | 'elderly' | 'workingAge' | 'youth';
}

const CombinedPopulationChart: React.FC<CombinedPopulationChartProps> = ({ data, selectedPrefectures, chartType }) => {
  const chartRef = useRef<any>(null);

  let chartData: any = {
    labels: [],
    datasets: [],
  };
  let chartTitle = '';
  
  const generateChartData = (data: PrefecturesData[], selectedPrefectures: number[], chartType: 'total' | 'elderly' | 'workingAge' | 'youth', populationType: 'total' | 'elderly' | 'workingAge' | 'youth', title: string): any => {
    return {
      labels: data ? data[0]?.populationData[populationType].map((entry: PopulationData) => entry.year.toString()) || [] : [],
      datasets: selectedPrefectures.map((prefCode) => {
        const selectedPrefecture = data ? data.find((pref) => pref.prefCode === prefCode) : null;
        const label = selectedPrefecture ? selectedPrefecture.prefName : '';
        const borderColor = `rgb(${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)})`;
  
        return {
          label,
          data: selectedPrefecture ? selectedPrefecture.populationData[populationType].map((entry) => entry.value) : [],
          borderColor,
          fill: false,
        };
      }),
      title,
    };
  };

  // chartType に基づいてデータとタイトルを設定
  switch (chartType) {
    case 'total':
      chartData = generateChartData(data!, selectedPrefectures, chartType, 'total', '総人口データグラフ');
      break;
    case 'elderly':
      chartData = generateChartData(data!, selectedPrefectures, chartType, 'elderly', '老年人口データグラフ');
      break;
    case 'workingAge':
      chartData = generateChartData(data!, selectedPrefectures, chartType, 'workingAge', '生産年齢人口データグラフ');
      break;
    case 'youth':
      chartData = generateChartData(data!, selectedPrefectures, chartType, 'youth', '年少人口データグラフ');
      break;
    default:
      break;
  }

  // オプションの設定
  const options = {
    responsive: true,
    plugins: {
      title: {
        display: true,
        text: chartTitle,
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: '年度',
        },
      },
      y: {
        title: {
          display: true,
          text: '人口',
        },
      },
    },
  };

  useEffect(() => {
    // チャートの再描画
    if (chartRef.current && chartRef.current.chartInstance) {
      chartRef.current.chartInstance.update();
    }
  }, [data, selectedPrefectures, chartType]);

  return (
    <div className={styles.rightBox}>
      <Line data-testid="line" ref={chartRef} data={chartData} options={options} />
    </div>
  );
};

export default CombinedPopulationChart;
