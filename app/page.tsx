"use client"
import React, { useEffect, useState } from 'react';
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';
import { PrefecturesData } from '../types';
import styles from './page.module.css'
import api from './api';
import { PrefectureList } from './components/PrefectureList'; 
import { PopulationChart } from './components/PopulationChart';
import { YouthPopulationChart } from './components/YouthPopulationChart';
import { ElderlyPopulationChart } from './components/ElderlyPopulationChart';
import { WorkingAgePopulationChart } from './components/WorkingAgePopulationChart';

export default function Home() {
  const [data, setData] = useState<PrefecturesData[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [selectedPrefectures, setSelectedPrefectures] = useState<number[]>([]);


  const fetchPrefecturesData = async () => {
    try {
      const prefectureResponse = await api.get<{ result: PrefecturesData[] }>('/prefectures');
      const prefecturesData = prefectureResponse.data.result;


      if (!prefecturesData) {
        throw new Error('Prefectures data is undefined.');
      }

      const populationDataPromises = prefecturesData.map(async (prefecture) => {
        const populationResponse = await api.get(`/population/composition/perYear?prefCode=${prefecture.prefCode}`);
        const populationData = populationResponse.data.result.data;
        // console.log('Population Response:', populationResponse.data.result.data);
      
        return {
          prefCode: prefecture.prefCode,
          prefName: prefecture.prefName,
          populationData: {
            total: populationData.find((item: { label: string; }) => item.label === '総人口')?.data.map((entry: { year: number; value: number; }) => ({ year: entry.year, value: entry.value })) || [],
            youth: populationData.find((item: { label: string; }) => item.label === '年少人口')?.data.map((entry: { year: number; value: number; }) => ({ year: entry.year, value: entry.value })) || [],
            workingAge: populationData.find((item: { label: string; }) => item.label === '生産年齢人口')?.data.map((entry: { year: number; value: number; }) => ({ year: entry.year, value: entry.value })) || [],
            elderly: populationData.find((item: { label: string; }) => item.label === '老年人口')?.data.map((entry: { year: number; value: number; }) => ({ year: entry.year, value: entry.value })) || [],
          },
        } as PrefecturesData;
      });
      
      const prefecturesPopulationData = await Promise.all(populationDataPromises);
      
      // console.log('Prefectures data:', prefecturesPopulationData);
      setData(prefecturesPopulationData);
      setLoading(false);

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
    // console.log('Selected Prefectures (before):', selectedPrefectures);
  
    setSelectedPrefectures((prevSelected) => {
      const updatedSelected = prevSelected.includes(prefCode)
        ? prevSelected.filter((code) => code !== prefCode)
        : [...prevSelected, prefCode];
  
      // console.log('Selected Prefectures (after):', updatedSelected);
  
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
  
    return selectedData;
  };
  

  return (
    <>
      <header className={styles.header}>
        <h1 className={styles.title}>Population data from RESAS API</h1>
      </header>
      <div className={styles.flexBox}>
        {loading ? (
          <div className={styles.loading1}>Loading</div>
        ) : error ? (
          <div className={styles.loading1}>
            {(
              <span>{error}</span>
            )}
          </div>
        ) : (
        <PrefectureList
          data={data || []}
          selectedPrefectures={selectedPrefectures} 
          onCheckboxChange={handleCheckboxChange}
        />
        )}
        <div className={styles.tabsBox}>
          <Tabs data-testid="tabsBox">
            <TabList className={styles.tabsUl}>
              <Tab data-type="total" className={styles.tabsLi}>総人口</Tab>
              <Tab data-type="youth" className={styles.tabsLi}>年少人口</Tab>
              <Tab data-type="workingAge" className={styles.tabsLi}>生産年齢人口</Tab>
              <Tab data-type="elderly" className={styles.tabsLi}>老年人口</Tab>
            </TabList>
            <TabPanel className={styles.tabsPanel}>
              {data ? (
                <PopulationChart
                  data={getDataByType(data, selectedPrefectures, 'total')}
                  selectedPrefectures={selectedPrefectures}
                />
              ) : (
                <div className={styles.loading1}>
                  <span>{error}</span>
                </div>
              )}
            </TabPanel>
            <TabPanel className={styles.tabsPanel}>
                {data ? (
                <YouthPopulationChart
                  data={getDataByType(data, selectedPrefectures, 'youth')}
                  selectedPrefectures={selectedPrefectures}
                />
                ) : (
                  <div className={styles.loading1}>
                    <span>{error}</span>
                  </div>
                )}
            </TabPanel>
            <TabPanel className={styles.tabsPanel}>
                {data ? (
                <WorkingAgePopulationChart
                  data={getDataByType(data, selectedPrefectures, 'workingAge')}
                  selectedPrefectures={selectedPrefectures}
                />
                ) : (
                  <div className={styles.loading1}>
                    <span>{error}</span>
                  </div>
                )}
            </TabPanel>
            <TabPanel className={styles.tabsPanel}>
                {data ? (
                <ElderlyPopulationChart
                  data={getDataByType(data, selectedPrefectures, 'elderly')}
                  selectedPrefectures={selectedPrefectures}
                />
                ) : (
                  <div className={styles.loading1}>
                    <span>{error}</span>
                  </div>
                )}
            </TabPanel>
          </Tabs>
        </div>
      </div>
    </>
  );
}
