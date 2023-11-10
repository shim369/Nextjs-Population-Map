// CommonChart.tsx
import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart, registerables } from 'chart.js';
import { CommonChartProps } from '../../types';
Chart.register(...registerables);

const CommonChart: React.FC<CommonChartProps> = ({ data, selectedPrefectures, title }) => {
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
      const allYears: string[] = Array.from(
        new Set(data.flatMap((prefectureData) => prefectureData.year.map((year) => year.toString())))
      );

      const datasets = selectedPrefectures.map((prefectureCode) => {
        const prefectureData = data.find((item) => item.prefCode.toString() === prefectureCode);
        const populationData = (prefectureData?.year || []).map((item) => item.value || 0);
        const prefectureName = prefectureData?.prefName || '';

        return {
          data: populationData,
          label: `${prefectureName}`,
          borderColor: `rgb(${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)})`,
        };
      });

      const updatedChartData = {
        labels: allYears,
        datasets,
      };

      setChartData(updatedChartData);
    } else {
      setChartData({
        labels: [],
        datasets: [],
      });
    }
    setLoading(false);
  }, [data, selectedPrefectures]);

  const options = {
    responsive: true,
    plugins: {
      title: {
        display: true,
        text: title,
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

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <Line width={500} height={400} data={chartData} options={options as any} />
    </div>
  );
};

export default CommonChart;
