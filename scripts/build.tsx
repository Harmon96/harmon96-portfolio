import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { build } from 'vite';
import { renderToString } from 'react-dom/server';
import { App, exhibitRedirects, pageMetadata, projectRoutes } from '../src/App';
import { profile } from '../src/content/portfolio';
import { hrefFor, normalizeBase } from '../src/lib/routes';

const base = normalizeBase(process.env.PORTFOLIO_BASE_PATH ?? '/');
const customOrigin = process.env.PORTFOLIO_SITE_ORIGIN;
const siteOrigin = customOrigin ?? 'https://harmon96.github.io';
const coverPath = '/images/portfolio-cover.jpg';
const coverHash = createHash('sha256').update(await readFile(`public${coverPath}`)).digest('hex').slice(0, 12);
const shareImage = new URL(hrefFor(coverPath, base), siteOrigin);
shareImage.searchParams.set('v', coverHash);
const coverAlt = `${profile.role} ${profile.name}의 파란색 포트폴리오 표지`;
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
async function writePage(path: string, html: string) {
  const destination = path === '/404/' ? 'dist/404.html' : resolve('dist', `.${path}`, 'index.html');
  await mkdir(resolve(destination, '..'), { recursive: true });
  await writeFile(destination, html);
}

const paths = ['/', ...projectRoutes.keys(), '/404/'];
for (const path of paths) {
  const metadata = pageMetadata(path);
  const canonical = metadata.canonical && hrefFor(metadata.canonical, base);
  const pageUrl = canonical && new URL(canonical, siteOrigin).href;
  const socialTags = canonical && pageUrl
    ? [
        `<link rel="canonical" href="${escape(customOrigin ? pageUrl : canonical)}" />`,
        `<meta property="og:url" content="${escape(pageUrl)}" />`,
        `<meta property="og:type" content="${projectRoutes.has(path) ? 'article' : 'website'}" />`,
        '<meta property="og:locale" content="ko_KR" />',
        `<meta property="og:title" content="${escape(metadata.title)}" />`,
        `<meta property="og:description" content="${escape(metadata.description)}" />`,
        `<meta property="og:image" content="${escape(shareImage.href)}" />`,
        '<meta property="og:image:type" content="image/jpeg" />',
        '<meta property="og:image:width" content="1200" />',
        '<meta property="og:image:height" content="630" />',
        `<meta property="og:image:alt" content="${escape(coverAlt)}" />`,
        '<meta name="twitter:card" content="summary_large_image" />',
        `<meta name="twitter:image" content="${escape(shareImage.href)}" />`,
        `<meta name="twitter:image:alt" content="${escape(coverAlt)}" />`,
      ]
    : ['<meta name="robots" content="noindex" />'];
  const html = template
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
  await writePage(path, html);
}

for (const [path, target] of exhibitRedirects) {
  const href = hrefFor(target, base);
  const isProject = projectRoutes.has(target);
  const canonicalPath = href.split('#')[0];
  const canonical = customOrigin ? new URL(canonicalPath, siteOrigin).href : canonicalPath;
  await writePage(path, `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>페이지가 이동했습니다 — 임재혁</title>
  <link rel="canonical" href="${escape(canonical)}">
  <script>
    (() => {
      const destination = new URL(${JSON.stringify(href)}, location.href);
      destination.search = location.search;
      if (${isProject} ? location.hash : location.hash.startsWith('#work-')) {
        destination.hash = location.hash;
      }
      location.replace(destination.href);
    })();
  </script>
  <noscript><meta http-equiv="refresh" content="0; url=${escape(href)}"></noscript>
</head>
<body><p><a href="${escape(href)}">${isProject ? '프로젝트 사례 보기' : '주요 작업 보기'}</a></p></body>
</html>`);
}

await writeFile('dist/.nojekyll', '');
await writeFile('dist/.build-info.json', JSON.stringify({ base, paths: [...paths, ...exhibitRedirects.keys()] }));
if (base === '/') {
  const directories = [...projectRoutes.keys(), ...exhibitRedirects.keys()]
    .map(path => path.slice(0, -1).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
  const config = {
    version: 3,
    routes: [
      { src: '^/index(?:\\.html)?/?$', headers: { Location: '/' }, status: 308 },
      { src: `^(${directories})(?:/index(?:\\.html)?/?)?$`, headers: { Location: '$1/' }, status: 308 },
      { src: `^(${directories})/$`, dest: '$1/index.html' },
      { handle: 'error' },
      { src: '^.*$', dest: '/404', status: 404 },
    ],
    overrides: { '404.html': { path: '404', contentType: 'text/html; charset=utf-8' } },
  };
  await writeFile('dist/.vercel-output-config.json', JSON.stringify(config));
}
console.log(`Generated ${paths.length} HTML pages and ${exhibitRedirects.size} redirects with base ${base}`);
