// api.js
import axios from 'axios';

const api = axios.create({
    baseURL: 'https://opendata.resas-portal.go.jp/api/v1/',
});

api.interceptors.request.use((config) => {
    // 環境変数からAPIキーを取得
    const apiKey = process.env.API_KEY;

    // API キーが存在する場合はヘッダーに追加
    if (apiKey) {
        config.headers['X-API-KEY'] = apiKey;
    }

    return config;
});

export default api;
