"use client"
import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import PopulationChart from './components/PopulationChart';
import styles from './page.module.css'
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';
import 'react-tabs/style/react-tabs.css';

interface PopulationChartProps {
  data: PrefecturesData[] | null;
  selectedPrefectures: number[];
}

export type PrefecturesData = {
  prefCode: number;
  prefName: string;
  year: PopulationData[];
}

export type PopulationData = {
  year: number;
  value: number;
}

export default function Home() {
  const [data, setData] = useState<PrefecturesData[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [selectedPrefectures, setSelectedPrefectures] = useState<number[]>([]);

  const getApiKey = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error('API_KEY is not set in the .env file.');
    }
    return apiKey;
  }

  const fetchPrefecturesData = async () => {
    try {
      const apiKey = getApiKey();
      const response = await axios.get('https://opendata.resas-portal.go.jp/api/v1/prefectures', {
        headers: {
          'X-API-KEY': apiKey,
        },
      });
      const prefecturesData = response.data.result;

      const populationDataPromises = prefecturesData.map(async (prefecture: any) => {
        const populationResponse = await axios.get(`https://opendata.resas-portal.go.jp/api/v1/population/composition/perYear?prefCode=${prefecture.prefCode}`, {
          headers: {
            'X-API-KEY': apiKey,
          },
        });
        const populationData = populationResponse.data.result.data.find((item: any) => item.label === '総人口');
        return {
          prefCode: prefecture.prefCode,
          prefName: prefecture.prefName,
          year: populationData ? populationData.data : [],
        };
      });

      const prefecturesPopulationData = await Promise.all(populationDataPromises);
      setData(prefecturesPopulationData);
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

  useEffect(() => {
    fetchPrefecturesData();
  }, []);


  return (
    <div>
      {loading ? (
        <div className={styles.loading}>Loading...</div>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <div>
          <h1>Data from API</h1>
          <div className={styles.tabsBox}>
            <Tabs>
              <TabList>
                <Tab>総人口</Tab>
                <Tab>年少人口</Tab>
                <Tab>生産年齢人口</Tab>
                <Tab>老年人口</Tab>
              </TabList>

              <TabPanel>
                <div>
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
              <PopulationChart data={data} selectedPrefectures={selectedPrefectures} />
            </div>
                </div>
              </TabPanel>
              <TabPanel>
                <div>年少人口のグラフ</div>
              </TabPanel>
              <TabPanel>
                <div>生産年齢人口のグラフ</div>
              </TabPanel>
              <TabPanel>
                <div>老年人口のグラフ</div>
              </TabPanel>
            </Tabs>
          </div>
        </div>
      )}
    </div>
  );
}
