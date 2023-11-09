import React, { useEffect, useState } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, Title, Tooltip, Legend, LineElement, PointElement } from "chart.js";
import { Line } from "react-chartjs-2";
import styles from '../page.module.css';
import axios from 'axios';

ChartJS.register(CategoryScale, LinearScale, Title, Tooltip, Legend, LineElement, PointElement);

interface PopulationData {
  year: number;
  value: number;
}

interface YouthPopulationChartProps {
  data: {
    prefCode: number;
    prefName: string;
    year: PopulationData[];
  }[] | null;
  selectedPrefectures: number[];
}

const YouthPopulationChart: React.FC<YouthPopulationChartProps> = ({ selectedPrefectures }) => {
    const [chartData, setChartData] = useState({
      labels: [] as string[],
      datasets: [] as {
        data: number[];
        label: string;
        borderColor: string;
      }[],
    });
  const [loading, setLoading] = useState(true);

  const getApiKey = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error('API_KEY is not set in the .env file.');
    }
    return apiKey;
  }

  const fetchYouthPopulationData = async () => {
    try {
        const apiKey = getApiKey();
        const response = await axios.get('https://opendata.resas-portal.go.jp/api/v1/prefectures', {
          headers: {
            'X-API-KEY': apiKey,
          },
        });
      const youthPopulationData = await response.data.result;

      const allYears: string[] = youthPopulationData.map((item: any) => item.year.toString());

      const datasets = selectedPrefectures.map((prefectureCode, index) => {
        const prefectureData = youthPopulationData.find((item: any) => item.prefCode === prefectureCode);
        if (prefectureData) {
          const populationData = prefectureData.map((item: any) => item.value);

          return {
            data: populationData,
            label: prefectureData.prefName,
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
    } catch (error) {
      console.error('Error fetching youth population data:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchYouthPopulationData();
  }, [selectedPrefectures]);

  const options = {
    responsive: true,
    plugins: {
      title: {
        display: true,
        text: "若年人口データグラフ",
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
      return <div className={styles.loading2}>都道府県を選択するとグラフが表示されます</div>;
    }

  return (
    <div className={styles.rightBox}>
      <Line
        width={500}
        height={400}
        data={chartData} 
        options={options as any} 
      />
    </div>
  );
};

export default YouthPopulationChart;