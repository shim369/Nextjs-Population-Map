import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import { PopulationChart } from '../PopulationChart';
import { PrefecturesData } from '../../../types';


jest.mock('react-chartjs-2', () => ({
    Line: () => null,
}));

describe('PopulationChart', () => {
    test('should render PopulationChart', async () => {
        const mockData = {
                "data": [
                    {
                        "label": "総人口",
                        "data": [
                            {
                                "year": 1960,
                                "value": 2430871
                            },
                            {
                                "year": 1965,
                                "value": 3014983
                            },
                            {
                                "year": 1970,
                                "value": 3866472
                            },
                            {
                                "year": 1975,
                                "value": 4821340
                            },
                            {
                                "year": 1980,
                                "value": 5420480
                            },
                            {
                                "year": 1985,
                                "value": 5863678
                            },
                            {
                                "year": 1990,
                                "value": 6405319
                            },
                            {
                                "year": 1995,
                                "value": 6759311
                            },
                            {
                                "year": 2000,
                                "value": 6938006
                            },
                            {
                                "year": 2005,
                                "value": 7054243
                            },
                            {
                                "year": 2010,
                                "value": 7194556
                            },
                            {
                                "year": 2015,
                                "value": 7266534
                            },
                            {
                                "year": 2020,
                                "value": 7344765
                            },
                            {
                                "year": 2025,
                                "value": 7202953
                            },
                            {
                                "year": 2030,
                                "value": 7076167
                            },
                            {
                                "year": 2035,
                                "value": 6909319
                            },
                            {
                                "year": 2040,
                                "value": 6721414
                            },
                            {
                                "year": 2045,
                                "value": 6524800
                            }
                        ]
                    },
                    {
                        "label": "年少人口",
                        "data": [
                            {
                                "year": 1960,
                                "value": 752024
                            },
                            {
                                "year": 1965,
                                "value": 790961
                            },
                            {
                                "year": 1970,
                                "value": 1002863
                            },
                            {
                                "year": 1975,
                                "value": 1340136
                            },
                            {
                                "year": 1980,
                                "value": 1458421
                            },
                            {
                                "year": 1985,
                                "value": 1380180
                            },
                            {
                                "year": 1990,
                                "value": 1196946
                            },
                            {
                                "year": 1995,
                                "value": 1090395
                            },
                            {
                                "year": 2000,
                                "value": 1024787
                            },
                            {
                                "year": 2005,
                                "value": 986361
                            },
                            {
                                "year": 2010,
                                "value": 953668
                            },
                            {
                                "year": 2015,
                                "value": 910805
                            },
                            {
                                "year": 2020,
                                "value": 858384
                            },
                            {
                                "year": 2025,
                                "value": 819197
                            },
                            {
                                "year": 2030,
                                "value": 778699
                            },
                            {
                                "year": 2035,
                                "value": 744151
                            },
                            {
                                "year": 2040,
                                "value": 723391
                            },
                            {
                                "year": 2045,
                                "value": 698496
                            }
                        ]
                    },
                    {
                        "label": "生産年齢人口",
                        "data": [
                            {
                                "year": 1960,
                                "value": 1545841
                            },
                            {
                                "year": 1965,
                                "value": 2066337
                            },
                            {
                                "year": 1970,
                                "value": 2665020
                            },
                            {
                                "year": 1975,
                                "value": 3223138
                            },
                            {
                                "year": 1980,
                                "value": 3624550
                            },
                            {
                                "year": 1985,
                                "value": 4060573
                            },
                            {
                                "year": 1990,
                                "value": 4660202
                            },
                            {
                                "year": 1995,
                                "value": 4976945
                            },
                            {
                                "year": 2000,
                                "value": 5011202
                            },
                            {
                                "year": 2005,
                                "value": 4892253
                            },
                            {
                                "year": 2010,
                                "value": 4749108
                            },
                            {
                                "year": 2015,
                                "value": 4507174
                            },
                            {
                                "year": 2020,
                                "value": 4335188
                            },
                            {
                                "year": 2025,
                                "value": 4350217
                            },
                            {
                                "year": 2030,
                                "value": 4217720
                            },
                            {
                                "year": 2035,
                                "value": 4002341
                            },
                            {
                                "year": 2040,
                                "value": 3700406
                            },
                            {
                                "year": 2045,
                                "value": 3491511
                            }
                        ]
                    },
                    {
                        "label": "老年人口",
                        "data": [
                            {
                                "year": 1960,
                                "value": 133006
                            },
                            {
                                "year": 1965,
                                "value": 157685
                            },
                            {
                                "year": 1970,
                                "value": 198589
                            },
                            {
                                "year": 1975,
                                "value": 256014
                            },
                            {
                                "year": 1980,
                                "value": 333874
                            },
                            {
                                "year": 1985,
                                "value": 420099
                            },
                            {
                                "year": 1990,
                                "value": 530539
                            },
                            {
                                "year": 1995,
                                "value": 681172
                            },
                            {
                                "year": 2000,
                                "value": 889243
                            },
                            {
                                "year": 2005,
                                "value": 1157006
                            },
                            {
                                "year": 2010,
                                "value": 1464860
                            },
                            {
                                "year": 2015,
                                "value": 1788735
                            },
                            {
                                "year": 2020,
                                "value": 1934994
                            },
                            {
                                "year": 2025,
                                "value": 2033539
                            },
                            {
                                "year": 2030,
                                "value": 2079748
                            },
                            {
                                "year": 2035,
                                "value": 2162827
                            },
                            {
                                "year": 2040,
                                "value": 2297617
                            },
                            {
                                "year": 2045,
                                "value": 2334793
                            }
                        ]
                    }
                ]
        }
        const mockSelectedPrefectures = [11];

        const prefecturesData: PrefecturesData[] = mockData.data.map(item => ({
            prefCode: 11,
            prefName: item.label as string,
            populationData: {
              total: item.label === "総人口" ? 
                item.data.map((populationItem: { year: number; value: number }) => ({
                  year: populationItem.year,
                  value: populationItem.value,
                  prefCode: 11, // 適切なデータに変更
                  prefName: item.label as string,
                })) : [],
              youth: item.label === "年少人口" ?
                item.data.map((populationItem: { year: number; value: number }) => ({
                  year: populationItem.year,
                  value: populationItem.value,
                  prefCode: 11, // 適切なデータに変更
                  prefName: item.label as string,
                })) : [],
              workingAge: item.label === "生産年齢人口" ?
                item.data.map((populationItem: { year: number; value: number }) => ({
                  year: populationItem.year,
                  value: populationItem.value,
                  prefCode: 11, // 適切なデータに変更
                  prefName: item.label as string,
                })) : [],
              elderly: item.label === "老年人口" ?
                item.data.map((populationItem: { year: number; value: number }) => ({
                  year: populationItem.year,
                  value: populationItem.value,
                  prefCode: 11, // 適切なデータに変更
                  prefName: item.label as string,
                })) : [],
            },
          }));


        // テスト対象のコンポーネントを描画
        render(<PopulationChart data={prefecturesData} selectedPrefectures={mockSelectedPrefectures} />);


        // チャートが表示されるまで待つ
        await waitFor(() => {
            const chartElement = screen.queryByTestId('population-chart');
            expect(chartElement).toBeInTheDocument();
        });
    
        const selectedPrefectureData = screen.getByText('埼玉県');
        expect(selectedPrefectureData).toBeInTheDocument();
        });
});