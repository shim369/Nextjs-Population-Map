import React from 'react';
import styles from '../page.module.css'
import { PrefecturesData } from '../../types';
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';
import CombinedPopulationChart from './CombinedPopulationChart';

interface TabsBoxProps {
  data: PrefecturesData[];
  selectedPrefectures: number[];
  onCheckboxChange: (prefCode: number) => void;
  error?: string;
}

export const TabsBox: React.FC<TabsBoxProps> = ({
  data,
  selectedPrefectures,
  onCheckboxChange,
  error,
}) => {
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
            <CombinedPopulationChart
              data={getDataByType(data, selectedPrefectures, 'total')}
              selectedPrefectures={selectedPrefectures}
              chartType="total"
            />
          ) : (
            <div className={styles.loading1}>
              <span>{error}</span>
            </div>
          )}
        </TabPanel>
        <TabPanel className={styles.tabsPanel}>
          {data ? (
            <CombinedPopulationChart
              data={getDataByType(data, selectedPrefectures, 'youth')}
              selectedPrefectures={selectedPrefectures}
              chartType="youth"
            />
          ) : (
            <div className={styles.loading1}>
              <span>{error}</span>
            </div>
          )}
        </TabPanel>
        <TabPanel className={styles.tabsPanel}>
          {data ? (
            <CombinedPopulationChart
              data={getDataByType(data, selectedPrefectures, 'workingAge')}
              selectedPrefectures={selectedPrefectures}
              chartType="workingAge"
            />
          ) : (
            <div className={styles.loading1}>
              <span>{error}</span>
            </div>
          )}
        </TabPanel>
        <TabPanel className={styles.tabsPanel}>
          {data ? (
            <CombinedPopulationChart
              data={getDataByType(data, selectedPrefectures, 'elderly')}
              selectedPrefectures={selectedPrefectures}
              chartType="elderly"
            />
          ) : (
            <div className={styles.loading1}>
              <span>{error}</span>
            </div>
          )}
        </TabPanel>
      </Tabs>
    </div>
  );
};
