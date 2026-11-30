import { Arrow } from '../components/Arrow';
import { homeProjects, profile } from '../content/portfolio';
import { hrefFor, playgroundPath, projectPath } from '../lib/routes';

export function Home({ base }: { base: string }) {
  return (
    <div className="portfolio-home wrap">
      <section className="portfolio-profile" id="about" aria-labelledby="profile-name">
        <div className="portfolio-identity">
          <h1 id="profile-name">{profile.name}</h1>
          <p className="portfolio-role">{profile.role}</p>
        </div>
        <div className="portfolio-links">
          {profile.links.map(({ label, href }) => (
            <a key={href} href={href} target={href.startsWith('mailto:') ? undefined : '_blank'} rel="noreferrer">
              {href.startsWith('mailto:') ? href.slice(7) : label}
              <span className="sr-only">{href.startsWith('mailto:') ? ' (메일 작성)' : ' (새 탭)'}</span>
              <Arrow direction="up-right" />
            </a>
          ))}
        </div>
        <a className="portfolio-exhibit" href={hrefFor(playgroundPath, base)}>
          <img src={hrefFor('/images/playground-knot.webp', base)} width="508" height="573" alt="" />
          <span>3D 전시 둘러보기 <Arrow /></span>
        </a>
      </section>

      <div className="portfolio-record">
        <section id="projects" aria-labelledby="projects-title">
          <h2 id="projects-title">주요 작업</h2>
          {profile.careers.map(({ company }) => (
            <div className="portfolio-work-group" key={company}>
              <h3 className="portfolio-company">{company}</h3>
              <div className="portfolio-work-list">
                {homeProjects.filter(project => project.company === company).map((project) => (
                  <article className="portfolio-project" key={project.slug} id={`work-${project.slug}`}>
                    <h4>
                      {project.details ? (
                        <a href={hrefFor(projectPath(project.slug), base)}>
                          {project.name}
                          <span className="portfolio-case-link">사례 읽기 <Arrow /></span>
                        </a>
                      ) : project.name}
                    </h4>
                    <p>{project.homeSummary}</p>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section id="experience" aria-labelledby="experience-title">
          <h2 id="experience-title">경력</h2>
          {profile.careers.map((career) => (
            <article className="portfolio-employer" key={career.company}>
              <p className="portfolio-tenure">{career.period}</p>
              <div>
                <h3>{career.company} <span>{career.role}</span></h3>
                {career.description.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
              </div>
            </article>
          ))}
        </section>
      </div>
    </div>
  );
}
