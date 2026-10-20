'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { NavItem } from './types';
import { DEFAULT_SITE_NAME } from './constants';
import { useAuthToken } from '@/src/lib/useAuthToken';
import { useTheme } from '@/src/lib/useTheme';

export default function SiteHeader({ menuItems, siteName }: { menuItems: NavItem[]; siteName: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { isLoggedIn, username, logout } = useAuthToken();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <header className="site-header">
      <button
        aria-label="Open menu"
        onClick={() => setMenuOpen(o => !o)}
        className="site-header__icon-btn site-header__hamburger"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      <Link href="/" className="site-header__logo">
        {siteName || DEFAULT_SITE_NAME}<span style={{ color: 'var(--accent)' }}>.</span>
      </Link>

      <nav className="site-header__nav">
        {menuItems.map(item => (
          <Link key={item.href} href={item.href} className="site-header__nav-link">
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="site-header__controls">
        <div className="site-header__search-wrap">
          {searchOpen ? (
            <form onSubmit={handleSearchSubmit} className="site-header__search-form">
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onBlur={() => !searchQuery && setSearchOpen(false)}
                placeholder="Search posts…"
                aria-label="Search posts"
                className="site-header__search-input"
              />
            </form>
          ) : (
            <button
              aria-label="Search"
              title="Search"
              onClick={() => setSearchOpen(true)}
              className="site-header__icon-btn"
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </button>
          )}
        </div>

        <button
          aria-label="Toggle theme"
          title="Toggle theme"
          onClick={toggleTheme}
          className="site-header__icon-btn"
        >
          {theme === 'dark' ? (
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          ) : (
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="4" />
              <line x1="12" y1="1" x2="12" y2="3" />
              <line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" />
              <line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
          )}
        </button>

        <div className="site-header__account-wrap">
          <button
            aria-label="Account"
            onClick={() => setAccountOpen(o => !o)}
            className={isLoggedIn ? 'site-header__avatar-btn' : 'site-header__icon-btn'}
          >
            {isLoggedIn ? (
              <span className="site-header__avatar">{username?.[0]?.toUpperCase()}</span>
            ) : (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            )}
          </button>

          {accountOpen && (
            <div className="site-header__account-menu">
              {isLoggedIn ? (
                <>
                  <div className="site-header__account-header">{username}</div>
                  <button
                    className="site-header__account-item site-header__account-item--btn"
                    onClick={() => {
                      setAccountOpen(false);
                      logout();
                    }}
                  >
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="site-header__account-item" onClick={() => setAccountOpen(false)}>
                    Log in
                  </Link>
                  <Link href="/register" className="site-header__account-item" onClick={() => setAccountOpen(false)}>
                    Sign up
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {menuOpen && (
        <nav className="site-header__mobile-drawer">
          {menuItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className="site-header__mobile-link"
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
