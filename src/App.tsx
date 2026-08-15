import { Header } from './components/Header';
import { useStore } from './state/store';

export default function App() {
  const count = useStore((s) => s.dataset?.quakes.length);
  return (
    <div className="app">
      <Header />
      <main className="main">{count != null && <p>{count} earthquakes loaded</p>}</main>
    </div>
  );
}
