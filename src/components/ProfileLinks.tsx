import { profile } from '../content/portfolio';
import { Arrow } from './Arrow';

export function ProfileLinks() {
  return profile.links.map(({ label, href }) => {
    const email = href.startsWith('mailto:');
    return (
      <a key={href} href={href} target={email ? undefined : '_blank'} rel={email ? undefined : 'noreferrer'}>
        {email ? href.slice(7) : label}
        <span className="sr-only">{email ? ' (이메일 보내기)' : ' (새 탭에서 열기)'}</span>
        <Arrow direction="up-right" />
      </a>
    );
  });
}
