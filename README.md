# JINKO 3D

**English** | [日本語](README.ja.md)

**▶ Demo: https://nextjs-population-map.vercel.app**

A 3D map of Japan's population, built with Next.js, TypeScript and three.js.
Each of the 47 prefectures is a column as tall as its population. Scroll to move from 1920 to 2020 and watch the columns rise and fall.
The data is Japan's national census, from the [e-Stat](https://www.e-stat.go.jp/) API. The page itself is in Japanese.

![The map in 1920: a column for each prefecture, with Tokyo, Osaka and Akita highlighted](docs/screenshots/top.jpg)

| 1980 | Comparing prefectures |
| --- | --- |
| ![The map in 1980: Tokyo and Osaka now tower over the other prefectures](docs/screenshots/1980.jpg) | ![Line chart of the total population of Tokyo, Osaka and Akita from 1920 to 2020](docs/screenshots/compare.jpg) |

## Features

- **Scroll through a century.** The year follows the scroll position, and the camera moves from the whole country to the Tokyo area and then Tohoku. The timeline on the right jumps straight to a year.
- **Pick prefectures.** Selected prefectures get their own color and a label on the map.
- **Compare them in a chart.** Total population, children (0–14), working age (15–64) and elderly (65+).
- **Sample mode.** Without an e-Stat ID, or if e-Stat cannot be reached, the page shows made-up sample data and says so on screen.

## Tech stack

| | |
| --- | --- |
| Framework | Next.js 16 (App Router) / React 19 |
| Language | TypeScript |
| 3D | three.js / @react-three/fiber (columns drawn with `InstancedMesh`) |
| Chart | Chart.js / react-chartjs-2 |
| Test | Vitest / Testing Library |
| Hosting | Vercel |

## Getting started

Node.js 24 is recommended.

```bash
npm install
cp .env.example .env   # fill in ESTAT_APP_ID
npm run dev            # http://localhost:3000
```

| Variable | Meaning |
| --- | --- |
| `ESTAT_APP_ID` | e-Stat application ID. Without it, the page shows sample data |
| `ESTAT_STATS_DATA_ID` | Statistics table ID. Optional, defaults to `0003410383` |

The ID is used only on the server and is never sent to the browser. `.env` is not committed.

### Getting an e-Stat application ID

1. Register at [e-Stat](https://www.e-stat.go.jp/) and log in.
2. On My Page, open 「API機能（アプリケーションID発行）」, enter a name and a URL (`http://localhost/` for local use), and issue an ID.
3. Set it as `ESTAT_APP_ID` in `.env`, or in Environment Variables on Vercel.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm start` | Serve the production build |
| `npm test` | Run the tests |
| `npm run lint` | Run ESLint |

## Project structure

```
app/page.tsx           loads the data on the server, refreshed once a day
app/components/        3D map, year timeline, prefecture picker, chart
app/lib/estat.ts       e-Stat API access and parsing
app/lib/population.ts  chooses between e-Stat and sample data
app/lib/sample.ts      sample data
```

## Data

Census time series by age group (three groups) and prefecture, 1920–2020, taken every five years: e-Stat table `0003410383`. Years between surveys are interpolated.

This service uses the API of e-Stat, the portal site of official statistics of Japan. The Japanese government does not guarantee the content of this service.
