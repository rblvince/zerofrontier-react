import { Link, NavLink } from 'react-router-dom';
import Atoll from '../components/Atoll.jsx';
import { useLanguage } from '../i18n/useLanguage.js';

// The menu comes from a list: a new page is one line here.
const NAV_LINKS = [
  { key: 'nav.missions', path: '/missions' },
  { key: 'nav.projects', path: '/projects' },
  { key: 'nav.propose', path: '/propose' },
  { key: 'nav.me', path: '/me' },
];

export default function Header() {
  const { t } = useLanguage();
  return (
    <header className="site-header">
      <nav className="container d-flex flex-wrap justify-content-between align-items-center gap-3" aria-label={t('nav.label')}>
        <Link to="/" className="brand" aria-label={t('brand.home')}>
          <Atoll />
          <span aria-hidden="true">{t('brand.name')}</span>
        </Link>
        <ul className="nav-list">
          {NAV_LINKS.map((item) => (
            <li key={item.path}>
              <NavLink to={item.path} className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}`}>
                {t(item.key)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
