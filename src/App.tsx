import { lazy, Suspense } from 'react';
import { DetailCard } from './components/DetailCard';
import { Filters } from './components/Filters';
import { Header } from './components/Header';
import { Legend } from './components/Legend';
import { MagnitudeChart } from './components/MagnitudeChart';
import { QuakeList } from './components/QuakeList';
import { Stats } from './components/Stats';
import { Timeline } from './components/Timeline';
import { Tooltip } from './components/Tooltip';

// three.js is big, load it separately so the rest of the page shows up first
const Globe = lazy(() => import('./globe/Globe'));

export default function App() {
  return (
    <div className="app">
      <Header />
      <aside className="sidebar">
        <Filters />
        <QuakeList />
      </aside>
      <main className="main">
        <Stats />
        <div className="globe-wrap">
          <Suspense fallback={<div className="globe-loading">Loading globe…</div>}>
            <Globe />
          </Suspense>
          <Legend />
          <DetailCard />
        </div>
        <div className="charts">
          <Timeline />
          <MagnitudeChart />
        </div>
      </main>
      <Tooltip />
      <footer className="footer">
        Data: <a href="https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php">USGS</a> · Earth imagery: NASA Blue
        Marble · <a href="https://github.com/iodiot/globe-dashboard">Source</a>
      </footer>
    </div>
  );
}
