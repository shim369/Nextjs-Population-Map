"use client"
import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import PrefectureList from './components/PrefectureList'; 
import PopulationChart from './components/PopulationChart';
import styles from './page.module.css'
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';
import 'react-tabs/style/react-tabs.css';
import ElderlyPopulationChart from './components/ElderlyPopulationChart';
import WorkingAgePopulationChart from './components/WorkingAgePopulationChart';
import YouthPopulationChart from './components/YouthPopulationChart';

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

  const fetchPrefecturesData = async (): Promise<void> => {
    try {
      const apiKey = getApiKey();
      const response = await axios.get(
        'https://opendata.resas-portal.go.jp/api/v1/prefectures',
        {
          headers: {
            'X-API-KEY': apiKey,
          },
        }
      );
  
      if (response.status === 200) {
        const responseData = response.data;
        if (responseData.statusCode === '429') {
          setError('Too many requests. Please try again later.');
          setLoading(false);
          console.log('Error:', 'Too many requests. Please try again later.');
          return;
        }
      } else {
        console.log('Unexpected response status:', response.status);
        setError('An unexpected error occurred. Please try again later.');
        setLoading(false);
      }
    } catch (error) {
      console.error('Error fetching prefectures data:', error);
      setError(
        'An error occurred while fetching data: ' +
          (error instanceof Error ? error.message : 'Unknown error')
      );
      setLoading(false);
    }
  };
  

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
    console.log('Calling fetchPrefecturesData...', new Date().toLocaleTimeString());
    fetchPrefecturesData();
  }, []);

  return (
    <div>
      {loading ? (
            <div className={styles.loading1}>Loading...</div>
          ) : error ? (
            <div className={styles.loading1}>
              {error.includes('Too many requests.') ? (
                <span>429 Too many requests.<br />リクエスト数が回数制限の上限を超えた為、24時間後リトライしてください。</span>
              ) : (
                <span>{error}</span>
              )}
            </div>
          ) : (
        <div>
          <h1 className={styles.title}>Data from RESAS API</h1>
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
                    <PrefectureList
                      data={data}
                      selectedPrefectures={selectedPrefectures}
                      onCheckboxChange={handleCheckboxChange}
                    />
                    <PopulationChart data={data} selectedPrefectures={selectedPrefectures} />
                  </div>
                </div>
              </TabPanel>
              <TabPanel>
                <div>
                  <div className={styles.flexBox}>
                    <PrefectureList
                      data={data}
                      selectedPrefectures={selectedPrefectures}
                      onCheckboxChange={handleCheckboxChange}
                    />
                    <YouthPopulationChart data={data} selectedPrefectures={selectedPrefectures} />
                  </div>
                </div>
              </TabPanel>
              <TabPanel>
                <div>
                  <div className={styles.flexBox}>
                    <PrefectureList
                      data={data}
                      selectedPrefectures={selectedPrefectures}
                      onCheckboxChange={handleCheckboxChange}
                    />
                    <WorkingAgePopulationChart data={data} selectedPrefectures={selectedPrefectures} />
                  </div>
                </div>
              </TabPanel>
              <TabPanel>
                <div>
                  <div className={styles.flexBox}>
                    <PrefectureList
                      data={data}
                      selectedPrefectures={selectedPrefectures}
                      onCheckboxChange={handleCheckboxChange}
                    />
                    <ElderlyPopulationChart data={data} selectedPrefectures={selectedPrefectures} />
                  </div>
                </div>
              </TabPanel>
            </Tabs>
          </div>
        </div>
      )}
    </div>
  );
}