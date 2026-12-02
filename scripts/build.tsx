import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { build } from 'vite';
import { renderToString } from 'react-dom/server';
import { App, pageMetadata, projectRoutes } from '../src/App';
import { hrefFor, normalizeBase, playgroundPath } from '../src/lib/routes';

const base = normalizeBase(process.env.PORTFOLIO_BASE_PATH ?? '/');
const siteOrigin = 'https://harmon96.github.io';
const coverUrl = new URL(hrefFor('/images/portfolio-cover.jpg', base), siteOrigin).href;
const coverAlt = '프론트엔드 개발자 임재혁의 이름 옆에 놓인 파란 매듭과 주황색 띠 조형물';
await build({ base });
const template = await readFile('dist/index.html', 'utf8');
const marker = '<div id="root"></div>';
if (!template.includes(marker))
  throw new Error('Static render failed: root placeholder is missing.');
const escape = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!,
  );
const paths = ['/', playgroundPath, ...projectRoutes.keys(), '/404/'];
for (const path of paths) {
  const metadata = pageMetadata(path);
  const canonical = metadata.canonical && hrefFor(metadata.canonical, base);
  const socialTags = canonical
    ? [
        `<link rel="canonical" href="${escape(canonical)}" />`,
        `<meta property="og:url" content="${escape(new URL(canonical, siteOrigin).href)}" />`,
        `<meta property="og:type" content="${projectRoutes.has(path) ? 'article' : 'website'}" />`,
        '<meta property="og:locale" content="ko_KR" />',
        `<meta property="og:title" content="${escape(metadata.title)}" />`,
        `<meta property="og:description" content="${escape(metadata.description)}" />`,
        `<meta property="og:image" content="${escape(coverUrl)}" />`,
        '<meta property="og:image:type" content="image/jpeg" />',
        '<meta property="og:image:width" content="1200" />',
        '<meta property="og:image:height" content="630" />',
        `<meta property="og:image:alt" content="${coverAlt}" />`,
        '<meta name="twitter:card" content="summary_large_image" />',
        `<meta name="twitter:image" content="${escape(coverUrl)}" />`,
        `<meta name="twitter:image:alt" content="${coverAlt}" />`,
      ]
    : ['<meta name="robots" content="noindex" />'];
  const html = template
    .replace('<html lang="ko">', path === playgroundPath ? '<html lang="ko" data-theme="spatial">' : '<html lang="ko">')
    .replace(
      marker,
      () => `<div id="root">${renderToString(<App path={path} base={base} />)}</div>`,
    )
    .replace(/<title>.*?<\/title>/, () => `<title>${escape(metadata.title)}</title>`)
    .replace(
      /<meta\b(?=[^>]*\bname="description")[^>]*>/,
      () => `<meta name="description" content="${escape(metadata.description)}" />`,
    )
    .replace('</head>', () => `${socialTags.join('\n')}\n</head>`);
  const destination =
    path === '/404/' ? 'dist/404.html' : resolve('dist', `.${path}`, 'index.html');
  await mkdir(resolve(destination, '..'), { recursive: true });
  await writeFile(destination, html);
}
await writeFile('dist/.nojekyll', '');
await writeFile('dist/.build-info.json', JSON.stringify({ base, paths }));
console.log(`Generated ${paths.length} HTML pages with base ${base}`);
