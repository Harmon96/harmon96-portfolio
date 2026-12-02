import type { ReactNode } from 'react';
import { profile } from '../content/portfolio';
import { Arrow } from './Arrow';
import { ProfileLinks } from './ProfileLinks';
import { hrefFor, playgroundPath } from '../lib/routes';
import { useActiveSection } from '../hooks/useActiveSection';
import { PageEffects } from './PageEffects';
import { WaterIntro } from './WaterIntro';
import { ThemeDice } from './ThemeDice';
import { PortfolioOpening } from './PortfolioOpening';

const homeSections = ['projects', 'experience'];

export function Layout({ children, base, playground, home }: { children: ReactNode; base: string; playground: boolean; home: boolean }) {
  const current = useActiveSection(homeSections);
  const active = playground ? 'projects' : current;
  return (
    <>
      <PageEffects />
      <a className="skip-link" href="#main">
        본문으로 건너뛰기
      </a>
      <header className={`site-header wrap ${playground ? 'workspace-header' : ''}`}>
        <a className="wordmark" href={base} aria-label="임재혁 포트폴리오 홈">
          {!playground && <img src={hrefFor('/favicon.svg', base)} width="27" height="27" alt="" />}
          <span>{profile.name}</span>
        </a>
        <div className="header-actions">
          <nav aria-label="주요 메뉴">
            <a aria-current={active === 'projects' ? 'location' : undefined}
              href={playground ? '#projects' : hrefFor('/#projects', base)}>작업</a>
            {!playground && (
              <>
                <a aria-current={active === 'experience' ? 'location' : undefined}
                  href={hrefFor('/#experience', base)}>경력</a>
                <a href={hrefFor(playgroundPath, base)}>3D 전시</a>
              </>
            )}
          </nav>
          {playground && <ThemeDice />}
        </div>
      </header>
      <main id="main" tabIndex={-1} className={playground ? 'workspace-main' : undefined}>
        {children}
      </main>
      <footer className="site-footer wrap">
        <div className="footer-identity">
          <a className="footer-name" href={base}>
            {profile.name}
            <span className="mono"> / {profile.role}</span>
          </a>
          {home && <PortfolioOpening base={base} />}
        </div>
        <div className="footer-links">
          <ProfileLinks />
          {playground && <WaterIntro />}
          <a href="#main">
            맨 위로
            <Arrow direction="up-right" />
          </a>
        </div>
      </footer>
    </>
  );
}
