import Link from 'next/link';
import type { NavItem, SiteInfo } from './types';
import { DEFAULT_SITE_NAME } from './constants';

export default function SiteFooter({ menuItems, siteInfo }: { menuItems: NavItem[]; siteInfo: SiteInfo }) {
  const siteName = siteInfo.siteName || DEFAULT_SITE_NAME;
  const { facebook, twitter, instagram } = siteInfo.socialLinks;

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <span className="site-header__logo">
            {siteName}<span style={{ color: 'var(--accent)' }}>.</span>
          </span>
          {siteInfo.siteDescription && (
            <p className="site-footer__tagline">{siteInfo.siteDescription}</p>
          )}
        </div>

        <nav className="site-footer__nav">
          {menuItems.map(item => (
            <Link key={item.href} href={item.href} className="site-footer__nav-link">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="site-footer__social">
          {facebook && (
            <a href={facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="site-footer__social-link">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22 12a10 10 0 1 0-11.5 9.9v-7H7.9V12h2.6V9.8c0-2.6 1.6-4 3.9-4 1.1 0 2.3.2 2.3.2v2.5h-1.3c-1.3 0-1.7.8-1.7 1.6V12h2.9l-.5 2.9h-2.4v7A10 10 0 0 0 22 12z" />
              </svg>
            </a>
          )}
          {twitter && (
            <a href={twitter} target="_blank" rel="noopener noreferrer" aria-label="Twitter / X" className="site-footer__social-link">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.9 2H22l-7.5 8.6L23.5 22h-6.9l-5.4-6.9L4.9 22H1.8l8-9.2L0.5 2h7l4.9 6.3L18.9 2z" />
              </svg>
            </a>
          )}
          {instagram && (
            <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="site-footer__social-link">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
          )}
        </div>
      </div>

      <div className="site-footer__bottom">© {new Date().getFullYear()} {siteName}. All rights reserved.</div>
    </footer>
  );
}
