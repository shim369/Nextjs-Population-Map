import React, { useEffect, useState } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, Title, Tooltip, Legend, LineElement, PointElement } from "chart.js";
import { Line } from "react-chartjs-2";
import styles from '../page.module.css';

ChartJS.register(CategoryScale, LinearScale, Title, Tooltip, Legend, LineElement, PointElement);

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
    labels: [] as string[],
    datasets: [] as {
      data: number[];
      label: string;
      borderColor: string;
    }[],
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (data && data.length > 0 && selectedPrefectures.length > 0) {
      const allYears: string[] = data[0].year.map((item) => item.year.toString());

      const datasets = selectedPrefectures.map((prefectureCode, index) => {
        const prefectureData = data.find((prefecture) => prefecture.prefCode === prefectureCode);
        if (prefectureData) {
          const years = prefectureData.year.map((item) => item.year.toString());
          const populationData = prefectureData.year.map((item) => item.value);
          const prefectureName = prefectureData.prefName;

          return {
            data: populationData,
            label: `${prefectureName}`,
            borderColor: `rgb(${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)})`,
          };
        } else {
          return {
            data: [],
            label: '',
            borderColor: '',
          };
        }
      });

      const updatedChartData = {
        labels: allYears,
        datasets,
      };

      setChartData(updatedChartData);
      setLoading(false);
    }
  }, [data, selectedPrefectures]);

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
          text: "年度",
        },
      },
      y: {
        title: {
          display: true,
          text: "人口",
        },
      },
    },
  }

    if (loading) {
      return <div className={styles.loading}>Loading...</div>;
    }

  return (
    <div className={styles.rightBox}>
      <Line
        width={500}
        height={500}
        data={chartData} 
        options={options as any} 
      />
    </div>
  );
};

export default PopulationChart;
