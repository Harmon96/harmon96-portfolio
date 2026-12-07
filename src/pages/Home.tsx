import { Arrow } from '../components/Arrow';
import { CasePreview } from '../components/CasePreview';
import { ProfileLinks } from '../components/ProfileLinks';
import { homeProjects, profile } from '../content/portfolio';
import { hrefFor, projectPath } from '../lib/routes';

export function Home({ base }: { base: string }) {
  return (
    <div className="portfolio-home wrap">
      <section className="portfolio-profile" id="about" aria-labelledby="profile-name">
        <div className="portfolio-identity">
          <div className="portfolio-signature">
            <p className="portfolio-role">{profile.role}</p>
            <h1 id="profile-name">{profile.name}</h1>
          </div>
          <div className="portfolio-identity-copy">
            <p className="portfolio-intro">{profile.intro}</p>
            <a className="portfolio-work-jump" href="#projects">
              주요 작업 보기 <Arrow direction="down" />
            </a>
          </div>
        </div>
        <div className="portfolio-links">
          <ProfileLinks />
        </div>
      </section>

      <div className="portfolio-record">
        <section id="projects" aria-labelledby="projects-title">
          <h2 id="projects-title">주요 작업</h2>
          {profile.careers.map(({ company }) => (
            <div className="portfolio-work-group" key={company}>
              <h3 className="portfolio-company" lang="en">{company}</h3>
              <div className="portfolio-work-list">
                {homeProjects.filter(project => project.company === company).map(project => {
                  const featured = Boolean(project.details?.guide);
                  return (
                    <article className={featured ? 'portfolio-project featured-work' : 'portfolio-project work-note'}
                      key={project.slug} id={`work-${project.slug}`}>
                      <a className="portfolio-case" href={hrefFor(projectPath(project.slug), base)}
                        aria-labelledby={`title-${project.slug}`}>
                        <h4 id={`title-${project.slug}`}>{project.name}</h4>
                        <p>{project.homeSummary}</p>
                        <span className="portfolio-case-link" aria-hidden="true">
                          {featured && '사례 읽기'} <Arrow />
                        </span>
                        {featured && <CasePreview slug={project.slug} />}
                      </a>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        <section id="experience" aria-labelledby="experience-title">
          <h2 id="experience-title">경력</h2>
          <div className="portfolio-careers">
            {profile.careers.map(career => (
              <article className="portfolio-employer" key={career.company}>
                <p className="portfolio-tenure">{career.period}</p>
                <div>
                  <h3>{career.company} <span lang="en">{career.role}</span></h3>
                  {career.description.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
