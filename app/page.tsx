"use client"
import { useEffect, useState } from 'react';
import axios from 'axios';

type prefecturesData = {
  prefCode: number;
  prefName: string;
  checked: boolean;
};

export default function Home() {
  const [data, setData] = useState<prefecturesData[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [checkedItems, setCheckedItems] = useState<{ [key: number]: boolean }>({});


  const fetchData = async () => {
    try {
      const apiKey = await getApiKey();
      const response = await axios.get('https://opendata.resas-portal.go.jp/api/v1/prefectures', {
        headers: {
          'X-API-KEY': apiKey,
        },
      });
      console.log('Data retrieved:', response.data);
      setData(response.data.result);
      setLoading(false);
    } catch (error) {
      console.error('Error:', error);
      setError('An error occurred while fetching data: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setLoading(false);
    }
  };

  const getApiKey = async () => {
    if (process.env.API_KEY) {
      return process.env.API_KEY;
    }
    return await fetchApiKeyFromRemote();
  };

  const fetchApiKeyFromRemote = async () => {
    try {
      const response = await axios.get('https://example.com/api/apikey');
      return response.data.apiKey;
    } catch (error) {
      throw new Error('Failed to fetch API key');
    }
  };
  const handleCheckboxChange = (prefCode: number) => {
    setData((prevData) =>
      (prevData || []).map((prefecture) =>
        prefecture.prefCode === prefCode
          ? { ...prefecture, checked: !prefecture.checked }
          : prefecture
      )
    );
  };
  

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div>
      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <div>
          <h1>Data from API:</h1>
          <ul>
            {data?.map((prefecture) => (
              <li key={prefecture.prefCode}>
                <label>
                  <input
                    type="checkbox"
                    checked={checkedItems[prefecture.prefCode]}
                    onChange={() => handleCheckboxChange(prefecture.prefCode)}
                  />
                  {prefecture.prefName}
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
