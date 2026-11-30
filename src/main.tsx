import { createRoot, hydrateRoot } from 'react-dom/client';
import { App, pageMetadata } from './App';
import { hrefFor, localPath, playgroundPath } from './lib/routes';
import './styles.css';
import 'lenis/dist/lenis.css';
import './exhibition.css';
import './components/case-sculpture.css';
import './spatial.css';
import './components/water-intro.css';
import './themes.css';
import './editions.css';
import './theme-picker.css';
import './typography.css';
import './rotation.css';
import './portfolio-home.css';
import './project-page.css';

const base = import.meta.env.BASE_URL;
const path = localPath(window.location.pathname, base);
if (path === '/' || path === playgroundPath) {
  const redirectOldBookmark = () => {
    if (window.location.hash === '#experiments') {
      window.location.replace(hrefFor(playgroundPath, base) + window.location.search + '#projects');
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
