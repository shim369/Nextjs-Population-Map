# JINKO 3D

[English](README.md) | **日本語**

**▶ デモ: https://nextjs-population-map.vercel.app**

日本の人口を3Dの地図で見る、Next.js・TypeScript・three.js のアプリです。
47都道府県の人口を柱の高さで表し、スクロールすると1920年から2020年まで、柱が伸び縮みします。
データは国勢調査で、[e-Stat](https://www.e-stat.go.jp/)（政府統計の総合窓口）の API から取得しています。

![1920年の地図。都道府県ごとに柱が立ち、東京・大阪・秋田に色が付いている](docs/screenshots/top.jpg)

| 1980年 | 都道府県の比較 |
| --- | --- |
| ![1980年の地図。東京と大阪の柱がほかの県より大きく伸びている](docs/screenshots/1980.jpg) | ![東京・大阪・秋田の総人口の推移を示す折れ線グラフ](docs/screenshots/compare.jpg) |

## 機能

- **スクロールで100年をたどる:** スクロールに合わせて年が進み、カメラが日本全体から首都圏、東北へと動きます。右の目盛りを押すと、その年へ移動します。
- **都道府県を選ぶ:** 選んだ都道府県の柱に色が付き、地図の上にラベルが出ます。
- **グラフで比べる:** 総人口・年少人口（0〜14歳）・生産年齢人口（15〜64歳）・老年人口（65歳以上）の推移を比べられます。
- **サンプル表示:** e-Stat の ID が無いときや取得に失敗したときは、仮のサンプルデータで表示し、画面にその旨を出します。

## 使っている技術

| | |
| --- | --- |
| フレームワーク | Next.js 16（App Router）/ React 19 |
| 言語 | TypeScript |
| 3D | three.js / @react-three/fiber（柱は `InstancedMesh` で描画） |
| グラフ | Chart.js / react-chartjs-2 |
| テスト | Vitest / Testing Library |
| ホスティング | Vercel |

## 始め方

Node.js 24 を推奨します。

```bash
npm install
cp .env.example .env   # ESTAT_APP_ID を書く
npm run dev            # http://localhost:3000
```

| 変数 | 内容 |
| --- | --- |
| `ESTAT_APP_ID` | e-Stat のアプリケーションID。無いときはサンプルデータを表示 |
| `ESTAT_STATS_DATA_ID` | 統計表ID。省略可（既定値は `0003410383`） |

ID はサーバー側だけで使い、ブラウザには送りません。`.env` はリポジトリに含めていません。

### e-Stat のアプリケーションIDを取る

1. [e-Stat](https://www.e-stat.go.jp/) でユーザー登録してログインする
2. マイページの「API機能（アプリケーションID発行）」で、名前とURL（ローカルなら `http://localhost/`）を入れて発行する
3. 発行された ID を `.env`（Vercel なら Environment Variables）の `ESTAT_APP_ID` に入れる

## コマンド

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発サーバーを起動 |
| `npm run build` | 本番用にビルド |
| `npm start` | ビルドしたものを起動 |
| `npm test` | テストを実行 |
| `npm run lint` | ESLint を実行 |

## 構成

```
app/page.tsx           サーバー側でデータを読み込む（1日ごとに取り直す）
app/components/        3D地図、年の目盛り、都道府県の選択、グラフ
app/lib/estat.ts       e-Stat API からの取得と変換
app/lib/population.ts  e-Stat とサンプルデータの切り替え
app/lib/sample.ts      サンプルデータ
```

## データ

国勢調査の時系列データ「年齢（3区分）別人口及び年齢別割合 － 全国，都道府県（大正9年～令和2年）」（統計表ID `0003410383`、5年ごと）を使っています。調査の間の年は、前後の値をつないで表示しています。

このサービスは、政府統計総合窓口(e-Stat)のAPI機能を使用していますが、サービスの内容は国によって保証されたものではありません。
