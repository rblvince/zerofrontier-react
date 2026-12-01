import { Outlet } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import AtollChart from '../components/AtollChart.jsx';

export default function DefaultLayout() {
  return (
    <div className="d-flex flex-column min-vh-100 chart-sheet">
      {/* The depth lines of the atoll, faint behind every sheet: decoration only. */}
      <AtollChart withIsland={false} className="chart-backdrop" />
      <Header />
      <main className="flex-grow-1 container py-5">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
