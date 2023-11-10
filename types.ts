export interface CommonChartProps {
  data: PrefecturesData[];
  selectedPrefectures: string[];
  title: string;
}

export interface PrefectureListProps {
  data: PrefecturesData[];
  selectedPrefectures: number[];
  onCheckboxChange: (prefCode: number) => void;
}

export interface PopulationData {
  label: string;
  year: number;
  value: number;
  prefCode: number;
  prefName: string;
}

export interface ChartProps {
  data: PopulationData[];
  selectedPrefectures: number[];
}

export interface PrefecturesData {
  prefCode: number;
  prefName: string;
  year: PopulationData[];
}