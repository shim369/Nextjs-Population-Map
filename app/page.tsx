"use client"
import { useEffect, useState } from 'react';
import axios from 'axios';

type prefecturesData = {
  prefCode: number;
  prefName: string;
};

export default function Home() {
  const [data, setData] = useState<prefecturesData[] | null>(null);
  const [error, setError] = useState<string>('');

  useEffect(() => {
  
    const config = {
      headers: {
        'X-API-KEY': process.env.API_KEY,
      },
    };
  
    axios.get('https://opendata.resas-portal.go.jp/api/v1/prefectures', config)
      .then((response) => {
        console.log('Data retrieved:', response.data);
        setData(response.data.result);
      })
      .catch((error) => {
        console.error('Error:', error);
        setError('An error occurred while fetching data.');
      });
  }, []);  

  return (
    <div>
      {data && data.length > 0 ? (
        <div>
          <h1>Data from API:</h1>
          <ul>
            {data.map((prefecture) => (
              <li key={prefecture.prefCode}>
                {prefecture.prefName}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        error ? (
          <p>{error}</p>
        ) : (
          <p>Loading...</p>
        )
      )}
    </div>
  );
}
