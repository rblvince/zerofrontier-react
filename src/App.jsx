import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from './i18n/LanguageContext.jsx';
import DefaultLayout from './layouts/DefaultLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import SectionPage from './pages/SectionPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import MissionsPage from './pages/MissionsPage.jsx';
import ProjectsPage from './pages/ProjectsPage.jsx';
import ProjectPage from './pages/ProjectPage.jsx';

// The frontend routes of SPEC §6 still waiting for their stage; the manifesto arrives at LAUNCH.
const SECTIONS = [
  { path: '/propose', page: 'propose' },
  { path: '/me', page: 'me' },
  { path: '/curator', page: 'curator' },
];

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<DefaultLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/missions" element={<MissionsPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:id" element={<ProjectPage />} />
            {SECTIONS.map(({ path, page }) => (
              <Route key={path} path={path} element={<SectionPage page={page} />} />
            ))}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}
