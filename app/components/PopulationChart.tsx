import React, { useEffect, useState } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from "chart.js";
import { Line } from "react-chartjs-2";
import styles from '../page.module.css'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

interface PopulationData {
  year: number;
  value: number;
}

interface PopulationChartProps {
  data: {
    prefCode: number;
    prefName: string;
    year: PopulationData[];
  }[] | null;
  selectedPrefectures: number[];
}

const PopulationChart: React.FC<PopulationChartProps> = ({ data, selectedPrefectures }) => {
  const [chartData, setChartData] = useState({
    datasets: [] as {
      data: number[];
      label: string;
      borderColor: string;
    }[],
  });

  const [loading, setLoading] = useState(true);

  const allYears: number[] = data
    ? data.reduce((years, prefecture) => {
      return years.concat(
        prefecture.year
          .filter(item => typeof item.year === 'number')
          .map(item => item.year)
      );
    }, [] as number[])
    : [];

  const minY = Math.min(...allYears);
  const maxY = Math.max(...allYears);

  const options = {
    responsive: true,
    plugins: {
      title: {
        display: true,
        text: "Population Data Chart",
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: "人口",
        },
      },
      y: {
        min: minY,
        max: maxY, 
        title: {
          display: true,
          text: "年度",
        },
        ticks: {
          callback: (value: number) => value.toString(),
        },
      },
    },
  };

  useEffect(() => {
    if (data && data.length > 0 && selectedPrefectures.length > 0) {
      const datasets = selectedPrefectures.map((prefectureCode, index) => {
        const populationData = (data.find(prefecture => prefecture.prefCode === prefectureCode)?.year || []);
        const prefectureName = (data.find(prefecture => prefecture.prefCode === prefectureCode)?.prefName) || ''; // 対応する都道府県名を取得
        return {
          data: populationData.map(item => item.value),
          label: `${prefectureName}`,
          borderColor: `rgb(${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)})`,
        };
      });

      const chartData = {
        datasets,
      };

      setChartData(chartData);
      setLoading(false);
    }
  }, [data, selectedPrefectures]);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className={styles.rightBox}>
      <Line
        width={800}
        height={500}
        data={chartData}
        options={options as any}
        id="chart-key"
      />
    </div>
  );
};

export default PopulationChart;
