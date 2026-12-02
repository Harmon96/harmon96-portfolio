import { playgroundProjects } from '../content/spatial';
import { homeProjects, type Project } from '../content/portfolio';
import { Arrow } from '../components/Arrow';
import { CasePreview } from '../components/CasePreview';
import { hrefFor, playgroundPath, projectPath } from '../lib/routes';

export function ProjectPage({ project, base, fromPlayground }: { project: Project; base: string; fromPlayground: boolean }) {
  const collection = fromPlayground ? playgroundProjects : homeProjects;
  const listPath = fromPlayground ? playgroundPath : '/';
  const index = collection.indexOf(project);
  const next = index >= 0 && collection.length > 1 ? collection[(index + 1) % collection.length] : undefined;
  const nextIsArticle = !fromPlayground && !!next?.details;
  const { details } = project;

  return (
    <div className="project-page wrap">
      <article id="scope" aria-labelledby="context">
        <a className="back-link" href={hrefFor(listPath + '#projects', base)}>
          <Arrow direction="left" />
          {fromPlayground ? '전시로 돌아가기' : '주요 작업으로'}
        </a>
        <header className="project-heading">
          <div className="project-opening">
            <h1 id="context">{project.name}</h1>
            {/* Keep section bookmarks usable on the shorter, single-paragraph project notes. */}
            <div id={details ? undefined : 'implementation'}>
              <p className="case-description" id={details ? undefined : 'result'}>{project.description}</p>
            </div>
          </div>
          <CasePreview slug={project.slug} />
          <dl className="project-facts">
            <div><dt>소속</dt><dd>{project.company}</dd></div>
            <div><dt>담당 범위</dt><dd>{project.role}</dd></div>
            {details?.milestone && <div><dt>출시</dt><dd>{details.milestone}</dd></div>}
            {details?.guide && (
              <div>
                <dt>서비스 이용 가이드</dt>
                <dd>
                  <a className="project-guide" href={details.guide.href} target="_blank" rel="noreferrer">
                    {details.guide.label}<span className="sr-only"> (새 탭에서 열기)</span><Arrow direction="up-right" />
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </header>
        {details?.sections.map(section => (
          <section className="project-section" id={section.id} key={section.id} aria-labelledby={`${section.id}-title`}>
            <h2 id={`${section.id}-title`}>{section.title}</h2>
            <div>
              {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </section>
        ))}
      </article>
      {next && (
        <nav className="next-case" aria-label="프로젝트 탐색">
          <a href={hrefFor(
            nextIsArticle ? projectPath(next.slug) : `${listPath}#work-${next.slug}`, base,
          )}>
            <small>{nextIsArticle ? '다음 사례' : fromPlayground ? '전시에서 보기' : '작업 목록에서 보기'}</small>
            <span>{next.name}</span>
            <Arrow />
          </a>
        </nav>
      )}
    </div>
  );
}
