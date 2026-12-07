import { createRoot, hydrateRoot } from 'react-dom/client';
import { App, pageMetadata } from './App';
import { localPath } from './lib/routes';
import './styles.css';
import 'lenis/dist/lenis.css';
import './exhibition.css';
import './components/water-intro.css';
import './themes.css';
import './editions.css';
import './theme-picker.css';
import './typography.css';
import './portfolio-home.css';
import './project-page.css';
import './work-themes.css';

const base = import.meta.env.BASE_URL;
const path = localPath(window.location.pathname, base);
if (path === '/') {
  const redirectOldBookmark = () => {
    if (window.location.hash === '#experiments') {
      window.location.replace('#projects');
    }
  };
  redirectOldBookmark();
  window.addEventListener('hashchange', redirectOldBookmark);
}
const metadata = pageMetadata(path);
document.title = metadata.title;
document.querySelector('meta[name="description"]')?.setAttribute('content', metadata.description);
const root = document.getElementById('root')!;
const app = <App path={path} base={base} />;
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
