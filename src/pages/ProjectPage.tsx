import { homeProjects, type Project } from '../content/portfolio';
import { Arrow } from '../components/Arrow';
import { hrefFor, projectPath } from '../lib/routes';

function DecisionDiagram({ slug }: { slug: string }) {
  if (slug === '1688-direct-purchase') {
    return (
      <figure className="case-diagram">
        <figcaption>옵션과 수량이 이어지는 두 화면</figcaption>
        <ol>
          <li><strong>상품 상세</strong><span>옵션과 수량 선택</span></li>
          <li><strong>장바구니</strong><span>앞에서 고른 옵션과 수량 유지</span></li>
        </ol>
      </figure>
    );
  }
  if (slug === 'delivery-logistics') {
    return (
      <figure className="case-diagram">
        <figcaption>같은 트래킹 번호로 묶인 상품의 이동 규칙</figcaption>
        <dl>
          <div><dt>입고 오류 없음</dt><dd>묶음 전체를 함께 이동</dd></div>
          <div><dt>입고 오류 있음</dt><dd>묶음 전체를 원래 목록에 유지</dd></div>
        </dl>
      </figure>
    );
  }
  return null;
}

export function ProjectPage({ project, base }: { project: Project; base: string }) {
  const index = homeProjects.indexOf(project);
  const next = index >= 0 && homeProjects.length > 1 ? homeProjects[(index + 1) % homeProjects.length] : undefined;
  const { details } = project;

  return (
    <div className="project-page wrap">
      <article id="scope" aria-labelledby="context">
        <a className="back-link" href={hrefFor('/#projects', base)}>
          <Arrow direction="left" />
          주요 작업으로
        </a>
        <header className="project-heading">
          <div className="project-opening">
            <h1 id="context">{project.name}</h1>
            {project.decision && <p className="case-decision">{project.decision}</p>}
            {/* Keep section bookmarks usable on the shorter, single-paragraph project notes. */}
            <div id={details ? undefined : 'implementation'}>
              <p className="case-description" id={details ? undefined : 'result'}>{project.description}</p>
            </div>
          </div>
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
              {section.id === 'implementation' && <DecisionDiagram slug={project.slug} />}
            </div>
          </section>
        ))}
      </article>
      {next && (
        <nav className="next-case" aria-label="프로젝트 탐색">
          <a href={hrefFor(projectPath(next.slug), base)}>
            <small>다음 작업</small>
            <span>{next.name}</span>
            <Arrow />
          </a>
        </nav>
      )}
    </div>
  );
}
