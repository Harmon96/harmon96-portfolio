import { Layout } from './components/Layout';
import { allProjects, profile } from './content/portfolio';
import { playgroundProjects } from './content/spatial';
import { playgroundPath, projectPath } from './lib/routes';
import { Home } from './pages/Home';
import { ProjectPage } from './pages/ProjectPage';

export const projectRoutes = new Map(allProjects.map(project => [projectPath(project.slug), project]));
export const exhibitRedirects = new Map<string, string>([
  [playgroundPath, '/#projects'],
  ...playgroundProjects.map(project => [projectPath(project.slug, 'playground'), projectPath(project.slug)] as const),
]);

export function pageMetadata(path: string) {
  const project = projectRoutes.get(path);
  return {
    title:
      path === '/'
        ? `${profile.name} — ${profile.role}`
        : project
          ? `${project.name} — 임재혁의 프로젝트`
          : '페이지를 찾을 수 없습니다 — 임재혁',
    description: project
      ? `${project.company} · ${project.homeSummary ?? project.description}`
      : path === '/' ? profile.description : '임재혁의 주요 작업 목록에서 프로젝트를 찾을 수 있습니다.',
    canonical: project ? projectPath(project.slug) : path === '/' ? '/' : undefined,
  };
}

export function App({ path, base }: { path: string; base: string }) {
  const project = projectRoutes.get(path);
  return (
    <Layout base={base} home={path === '/'}>
      {path === '/' ? (
        <Home base={base} />
      ) : project ? (
        <ProjectPage project={project} base={base} />
      ) : (
        <section className="not-found wrap">
          <h1>페이지를 찾을 수 없습니다</h1>
          <p>주소를 확인해 주세요.</p>
          <a className="primary-link" href={`${base}#projects`}>
            주요 작업 보기
          </a>
        </section>
      )}
    </Layout>
  );
}
