"use client"
import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import PopulationChart from './components/PopulationChart';
import styles from './page.module.css'

interface PopulationChartProps {
  data: PrefecturesData[] | null;
  selectedPrefectures: number[];
}


export type PrefecturesData = {
  data: any;
  prefCode: number;
  prefName: string;
  checked: boolean;
  year: number;
}

export default function Home() {
  const [data, setData] = useState<PrefecturesData[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [selectedPrefectures, setSelectedPrefectures] = useState<number[]>([]);
  const chartRef = useRef<HTMLCanvasElement | null>(null);

  const getApiKey = () => {
    // .env ファイルから API キーを読み込む
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error('API_KEY is not set in the .env file.');
    }
    return apiKey;
  }
  const fetchData = async () => {
    try {
      const apiKey = getApiKey();
      const response = await axios.get('https://opendata.resas-portal.go.jp/api/v1/prefectures', {
        headers: {
          'X-API-KEY': apiKey,
        },
      });
      console.log('Data retrieved:', response.data);
      setData(response.data.result);
      setLoading(false);
    } catch (error) {
      console.error('Error:', error);
      setError('An error occurred while fetching data: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setLoading(false);
    }
  }

  const handleCheckboxChange = (prefCode: number) => {
    if (selectedPrefectures.includes(prefCode)) {
      setSelectedPrefectures((prevSelected) =>
        prevSelected.filter((code) => code !== prefCode)
      );
    } else {
      setSelectedPrefectures((prevSelected) => [...prevSelected, prefCode]);
    }
  }
  

  const formattedData = data?.map((prefecture, index) => ({
    prefCode: index + 1, // 仮の値、適切な値に置き換える必要があります
    prefName: prefecture.prefName,
    year: [{ year: prefecture.year, value: 0 }], // 適切な初期値を設定
  })) || [];

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div>
      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <div>
          <h1>Data from API:</h1>
          <div className={styles.flexBox}>
            <ul className={styles.leftBox}>
              {data?.map((prefecture) => (
                <li key={prefecture.prefCode}>
                  <label>
                    <input
                      type="checkbox"
                      checked={selectedPrefectures.includes(prefecture.prefCode)}
                      onChange={() => handleCheckboxChange(prefecture.prefCode)}
                    />
                    {prefecture.prefName}
                  </label>
                </li>
              ))}
            </ul>
            <PopulationChart data={formattedData} selectedPrefectures={selectedPrefectures} />
        </div>
      </div>
      )}
    </div>
  );
}