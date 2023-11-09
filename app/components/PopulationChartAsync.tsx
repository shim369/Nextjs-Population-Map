import React, { useEffect, useState } from 'react';
import PopulationChart from './PopulationChart';
import styles from '../page.module.css';

interface PopulationChartAsyncProps {
  fetchData: () => Promise<any[]>;
  selectedPrefectures: number[];
}

const PopulationChartAsync: React.FC<PopulationChartAsyncProps> = ({ fetchData, selectedPrefectures }) => {
  const [data, setData] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const fetchDataAsync = async () => {
      try {
        const result = await fetchData();
        setData(result);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching population chart data:', error);
        setError('An error occurred while fetching population chart data');
        setLoading(false);
      }
    };

    fetchDataAsync();
  }, [fetchData]);

  return (
    <div className={styles.rightBox}>
      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <PopulationChart data={data} selectedPrefectures={selectedPrefectures} />
      )}
    </div>
  );
};

export default PopulationChartAsync;