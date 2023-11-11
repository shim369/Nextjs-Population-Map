"use client"
import React, { useEffect, useState } from 'react';
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';
import { PrefecturesData } from '../types';
import styles from './page.module.css'
// import 'react-tabs/style/react-tabs.css';
import axios from 'axios';
import PrefectureList from './components/PrefectureList'; 
import PopulationChart from './components/PopulationChart';
import YouthPopulationChart from './components/YouthPopulationChart';
import ElderlyPopulationChart from './components/ElderlyPopulationChart';
import WorkingAgePopulationChart from './components/WorkingAgePopulationChart';

export default function Home() {
  const [data, setData] = useState<PrefecturesData[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [selectedPrefectures, setSelectedPrefectures] = useState<number[]>([]);


  const fetchPrefecturesData = async () => {
    try {
      const apiKey = process.env.API_KEY;
      const prefectureResponse = await axios.get('https://opendata.resas-portal.go.jp/api/v1/prefectures', {
        headers: {
          'X-API-KEY': apiKey,
        },
      });
      const prefecturesData = prefectureResponse.data.result;

      const populationDataPromises = prefecturesData.map(async (prefecture: any) => {
        const populationResponse = await axios.get(`https://opendata.resas-portal.go.jp/api/v1/population/composition/perYear?prefCode=${prefecture.prefCode}`, {
          headers: {
            'X-API-KEY': apiKey,
          },
        });
      
        const populationData = populationResponse.data.result.data;
      
        return {
          prefCode: prefecture.prefCode,
          prefName: prefecture.prefName,
          populationData: {
            total: populationData.find((item: any) => item.label === '総人口')?.data.map((entry: any) => ({ year: entry.year, value: entry.value })) || [],
            youth: populationData.find((item: any) => item.label === '年少人口')?.data.map((entry: any) => ({ year: entry.year, value: entry.value })) || [],
            workingAge: populationData.find((item: any) => item.label === '生産年齢人口')?.data.map((entry: any) => ({ year: entry.year, value: entry.value })) || [],
            elderly: populationData.find((item: any) => item.label === '老年人口')?.data.map((entry: any) => ({ year: entry.year, value: entry.value })) || [],
          },
        } as PrefecturesData;
      });
      
      const prefecturesPopulationData = await Promise.all(populationDataPromises);
      setData(prefecturesPopulationData);
      setLoading(false);

      if (prefectureResponse.status === 200) {
        const responseData = prefectureResponse.data;
        if (responseData.statusCode === '429') {
          setError('Too many requests. Please try again later.');
          setLoading(false);
          console.log('Error:', 'Too many requests. Please try again later.');
          return;
        }
      } else {
        console.log('Unexpected response status:', prefectureResponse.status);
        setError('An unexpected error occurred. Please try again later.');
        setLoading(false);
      }
    } catch (error) {
      console.error('Error:', error);
      setError('An error occurred while fetching data: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchPrefecturesData();
  }, []);

  const handleCheckboxChange = (prefCode: number) => {
    console.log('Selected Prefectures (before):', selectedPrefectures);
  
    // 状態更新のコールバック関数を使用
    setSelectedPrefectures((prevSelected) => {
      const updatedSelected = prevSelected.includes(prefCode)
        ? prevSelected.filter((code) => code !== prefCode)
        : [...prevSelected, prefCode];
  
      console.log('Selected Prefectures (after):', updatedSelected);
  
      // 状態が更新された後に依存する他のアクションをここで実行
  
      return updatedSelected;
    });
  }
  
  
  
  const getDataByType = (prefectureData: PrefecturesData[], selectedPrefectures: number[], chartType: string) => {
    const selectedData: PrefecturesData[] = [];
  
    selectedPrefectures.forEach(prefCode => {
      const selectedPrefecture = prefectureData.find(prefecture => prefecture.prefCode === prefCode);
      if (selectedPrefecture) {
        selectedData.push(selectedPrefecture);
      }
    });
  
    console.log('Selected Data:', selectedData);
  
    return selectedData;
  };
  

  return (
    <div>
      {loading ? (
        <div className={styles.loading1}>Loading...</div>
      ) : error ? (
        <div className={styles.loading1}>
          {error.includes('Too many requests.') ? (
            <span>429 Too many requests.<br />リクエスト数が回数制限の上限を超えた為、後でリトライしてください。</span>
          ) : (
            <span>{error}</span>
          )}
        </div>
      ) : (
        <div>
          <header className={styles.header}>
            <h1 className={styles.title}>Data from RESAS API</h1>
          </header>
          <div className={styles.flexBox}>
            <PrefectureList
              data={data || []}
              selectedPrefectures={selectedPrefectures} 
              onCheckboxChange={handleCheckboxChange}
            />
            <div className={styles.tabsBox}>
              <Tabs>
                <TabList className={styles.tabsUl}>
                  <Tab data-type="total" className={styles.tabsLi}>総人口</Tab>
                  <Tab data-type="youth" className={styles.tabsLi}>年少人口</Tab>
                  <Tab data-type="workingAge" className={styles.tabsLi}>生産年齢人口</Tab>
                  <Tab data-type="elderly" className={styles.tabsLi}>老年人口</Tab>
                </TabList>
                <TabPanel className={styles.tabsPanel}>
                  {data && (
                    <PopulationChart
                      data={getDataByType(data, selectedPrefectures, 'total')}
                      selectedPrefectures={selectedPrefectures}
                    />
                  )}
                </TabPanel>
                <TabPanel className={styles.tabsPanel}>
                  {data && (
                    <YouthPopulationChart
                      data={getDataByType(data, selectedPrefectures, 'youth')}
                      selectedPrefectures={selectedPrefectures}
                    />
                  )}
                </TabPanel>
                <TabPanel className={styles.tabsPanel}>
                  {data && (
                    <WorkingAgePopulationChart
                      data={getDataByType(data, selectedPrefectures, 'workingAge')}
                      selectedPrefectures={selectedPrefectures}
                    />
                  )}
                </TabPanel>
                <TabPanel className={styles.tabsPanel}>
                  {data && (
                    <ElderlyPopulationChart
                      data={getDataByType(data, selectedPrefectures, 'elderly')}
                      selectedPrefectures={selectedPrefectures}
                    />
                  )}
                </TabPanel>
              </Tabs>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
