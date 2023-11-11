export interface PrefectureListProps {
  data: PrefecturesData[];
  selectedPrefectures: number[];
  onCheckboxChange: (prefCode: number) => void;
}

export interface PopulationData {
  year: number;
  value: number;
  prefCode: number;
  prefName: string; 
}

export interface PrefecturesData {
  prefCode: number;
  prefName: string;
  populationData: {
    total: PopulationData[];
    youth: PopulationData[];
    workingAge: PopulationData[];
    elderly: PopulationData[];
  };
}
