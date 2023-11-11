import React, { useEffect, useRef, ForwardedRef } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, Title, Tooltip, Legend, LineElement, PointElement } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { PrefecturesData } from '../../types';
import styles from '../page.module.css';
ChartJS.register(CategoryScale, LinearScale, Title, Tooltip, Legend, LineElement, PointElement);

interface PopulationChartProps {
  data: PrefecturesData[] | null;
  selectedPrefectures: number[];
}

const PopulationChart: React.FC<PopulationChartProps> = ({ data, selectedPrefectures }) => {
  const chartRef = useRef<any>(null);

  // チャートデータの作成
  const chartData = {
    labels: data ? data[0]?.populationData.total.map((entry) => entry.year.toString()) || [] : [],
    datasets: selectedPrefectures.map((prefCode) => {
      const selectedPrefecture = data ? data.find((pref) => pref.prefCode === prefCode) : null;
      const label = selectedPrefecture ? selectedPrefecture.prefName : '';
      const borderColor = `rgb(${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)})`;
  
      return {
        label,
        data: selectedPrefecture ? selectedPrefecture.populationData.total.map((entry) => entry.value) : [],
        borderColor,
        fill: false,
      };
    }),
  };

  // オプションの設定
  const options = {
    responsive: true,
    plugins: {
      title: {
        display: true,
        text: '総人口データグラフ',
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
  }, [data, selectedPrefectures]);

  return (
    <div className={styles.rightBox}>
      <Line data-testid="population-chart" ref={chartRef} data={chartData} options={options} />
    </div>
  );
};

export default PopulationChart;