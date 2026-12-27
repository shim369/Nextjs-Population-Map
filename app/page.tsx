import Explorer from './components/Explorer';
import { loadPopulation } from './lib/population';

// e-Stat のデータは1日ごとに取り直す
export const revalidate = 86400;

export default async function Home() {
  const { data, source, error } = await loadPopulation();
  return (
    <main id="top">
      <Explorer data={data} source={source} error={error} />
    </main>
  );
}
