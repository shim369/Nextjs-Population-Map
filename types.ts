export interface PopulationData {
  year: number;
  value: number;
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
