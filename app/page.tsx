"use client"
import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import PrefectureList from './components/PrefectureList'; 
import PopulationChart from './components/PopulationChart';
import YouthPopulationChart from './components/YouthPopulationChart';
import ElderlyPopulationChart from './components/ElderlyPopulationChart';
import WorkingAgePopulationChart from './components/WorkingAgePopulationChart';
import styles from './page.module.css'
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';
import 'react-tabs/style/react-tabs.css';
import { PopulationData, PrefecturesData } from '../types';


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
      console.error('Error:', error);
      setError('An error occurred while fetching data: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setLoading(false);
    }
  }

  const getDataByLabel = (label: string): PopulationData[] => {
  return data
    ? data
        .map(item => item.year.find(d => d.label === label))
        .filter((item): item is PopulationData => item !== undefined)
    : [];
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
          <div className={styles.flexBox}>
          <PrefectureList
            data={data || []}
            selectedPrefectures={selectedPrefectures}
            onCheckboxChange={handleCheckboxChange}
          />
          <div className={styles.tabsBox}>
            <Tabs>
              <TabList>
                <Tab>総人口</Tab>
                <Tab>年少人口</Tab>
                <Tab>生産年齢人口</Tab>
                <Tab>老年人口</Tab>
              </TabList>
              <TabPanel>
                <h2>総人口のグラフ</h2>
                <PopulationChart data={getDataByLabel('総人口')} selectedPrefectures={selectedPrefectures} />
              </TabPanel>

              <TabPanel>
                <h2>年少人口のグラフ</h2>
                <YouthPopulationChart data={getDataByLabel('年少人口')} selectedPrefectures={selectedPrefectures} />
              </TabPanel>

              <TabPanel>
                <h2>生産年齢人口のグラフ</h2>
                <WorkingAgePopulationChart data={getDataByLabel('生産年齢人口')} selectedPrefectures={selectedPrefectures} />
              </TabPanel>

              <TabPanel>
                <h2>老年人口のグラフ</h2>
                <ElderlyPopulationChart data={getDataByLabel('老年人口')} selectedPrefectures={selectedPrefectures} />
              </TabPanel>
            </Tabs>
          </div>
          </div>
        </div>
      )}
    </div>
  );
}