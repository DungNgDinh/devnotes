import Link from 'next/link';
import type { NavItem } from './types';

// Site name, tagline and social links are static for now — replaced by a real
// GET /api/settings fetch in Phase B0 item 3.
export default function SiteFooter({ menuItems }: { menuItems: NavItem[] }) {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <span className="site-header__logo">
            devnotes<span style={{ color: 'var(--accent)' }}>.</span>
          </span>
          <p className="site-footer__tagline">Notes on Magento, Shopify, AI &amp; data infrastructure.</p>
        </div>

        <nav className="site-footer__nav">
          {menuItems.map(item => (
            <Link key={item.href} href={item.href} className="site-footer__nav-link">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="site-footer__social">
          <a href="#" aria-label="GitHub" className="site-footer__social-link">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 .5C5.73.5.98 5.24.98 11.52c0 5.02 3.26 9.28 7.77 10.78.57.1.78-.25.78-.55 0-.27-.01-1.16-.02-2.1-3.16.69-3.83-1.34-3.83-1.34-.52-1.32-1.26-1.67-1.26-1.67-1.03-.7.08-.69.08-.69 1.14.08 1.74 1.17 1.74 1.17 1.01 1.73 2.66 1.23 3.31.94.1-.73.4-1.23.72-1.51-2.52-.29-5.17-1.26-5.17-5.6 0-1.24.44-2.25 1.17-3.04-.12-.29-.51-1.45.11-3.02 0 0 .96-.31 3.15 1.16.91-.25 1.89-.38 2.86-.39.97 0 1.95.13 2.86.39 2.18-1.47 3.14-1.16 3.14-1.16.63 1.57.23 2.73.11 3.02.73.79 1.17 1.8 1.17 3.04 0 4.35-2.65 5.31-5.18 5.59.41.35.77 1.04.77 2.11 0 1.52-.01 2.75-.01 3.12 0 .3.2.66.79.55A11.03 11.03 0 0 0 23.02 11.5C23.02 5.24 18.27.5 12 .5z" />
            </svg>
          </a>
          <a href="#" aria-label="X" className="site-footer__social-link">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.9 2H22l-7.5 8.6L23.5 22h-6.9l-5.4-6.9L4.9 22H1.8l8-9.2L0.5 2h7l4.9 6.3L18.9 2z" />
            </svg>
          </a>
        </div>
      </div>

      <div className="site-footer__bottom">© {new Date().getFullYear()} devnotes. All rights reserved.</div>
    </footer>
  );
}
