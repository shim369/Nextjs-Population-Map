import React, { useEffect, useRef } from 'react';
import { PrefecturesData } from '../../types';
import styles from '../page.module.css';
import { Chart as ChartJS, CategoryScale, LinearScale, Title, Tooltip, Legend, LineElement, PointElement } from 'chart.js';
import { Line } from 'react-chartjs-2';
ChartJS.register(CategoryScale, LinearScale, Title, Tooltip, Legend, LineElement, PointElement);


interface ElderlyPopulationChartProps {
  data: PrefecturesData[] | null;
  selectedPrefectures: number[];
}

const ElderlyPopulationChart: React.FC<ElderlyPopulationChartProps> = ({ data, selectedPrefectures }) => {
  const chartRef = useRef<any>(null);

  const chartData = {
    labels: data ? data[0]?.populationData.elderly.map((entry) => entry.year.toString()) || [] : [],
    datasets: selectedPrefectures.map((prefCode) => {
      const selectedPrefecture = data ? data.find((pref) => pref.prefCode === prefCode) : null;
      const label = selectedPrefecture ? selectedPrefecture.prefName : '';
      const borderColor = `rgb(${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)})`;
  
      return {
        label,
        data: selectedPrefecture ? selectedPrefecture.populationData.elderly.map((entry) => entry.value) : [],
        borderColor,
        fill: false,
      };
    }),
  };
  
  const options = {
    responsive: true,
    plugins: {
      title: {
        display: true,
        text: '老年人口データグラフ',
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
      <Line ref={chartRef} data={chartData} options={options} />
    </div>
  );
};

export default ElderlyPopulationChart;
