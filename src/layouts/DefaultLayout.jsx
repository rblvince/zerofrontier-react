import { Outlet } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';

export default function DefaultLayout() {
  return (
    <div className="d-flex flex-column min-vh-100 chart-sheet">
      <Header />
      <main className="flex-grow-1 container py-5">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
