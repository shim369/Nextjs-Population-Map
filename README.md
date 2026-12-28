# JINKO 3D — 日本の人口を地形で見る

47都道府県の人口を3Dの柱で表し、スクロールで1920年から2020年までの変化をたどる Next.js アプリです。
柱の高さが人口で、スクロールに合わせて年が進み、カメラが日本全体から首都圏、東北へと動きます。
都道府県を選ぶと、柱とラベルに色が付き、下のグラフで総人口・年少人口・生産年齢人口・老年人口の推移を比べられます。

## 使っている技術

- Next.js 16（App Router）。データはサーバー側で取得し、1日ごとに取り直します
- three.js ＋ @react-three/fiber（47本の柱は InstancedMesh で1回の描画）
- Chart.js ＋ react-chartjs-2（推移のグラフ）
- Vitest ＋ Testing Library（テスト）

## データ

政府統計の総合窓口（e-Stat）の API で、国勢調査の時系列データ
「年齢（3区分）別人口及び年齢別割合 － 全国，都道府県（大正9年～令和2年）」（統計表ID `0003410383`）を取得しています。

このサービスは、政府統計総合窓口(e-Stat)のAPI機能を使用していますが、サービスの内容は国によって保証されたものではありません。

## 始め方

```bash
npm install
cp .env.example .env.local   # ESTAT_APP_ID を書く
npm run dev
```

`ESTAT_APP_ID` が無いときや、e-Stat から取得できなかったときは、仮のサンプルデータで表示します（画面右下に「サンプルデータを表示中」と出ます）。

### e-Stat のアプリケーションIDを取る

1. [e-Stat](https://www.e-stat.go.jp/) でユーザー登録してログインする
2. マイページの「API機能（アプリケーションID発行）」で、名前とURL（ローカルなら `http://localhost/`）を入れて発行する
3. 発行された appId を `.env.local`（Vercel なら Environment Variables）の `ESTAT_APP_ID` に入れる

appId はサーバー側だけで使い、ブラウザには送りません。

## テスト

```bash
npm test
```
