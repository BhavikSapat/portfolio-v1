import React, { useState, useEffect } from 'react';
import { BrandMark, GitHubIcon, InstagramIcon, LinkedInIcon, TranslateIcon } from './BrandMark';
import { RollText } from './RollText';
import { COPY, BRAND_PROFILE, type Language } from '../data/portfolioData';

interface HeaderProps {
  currentPath: string;
  lang: Language;
  onToggleLang: () => void;
  onNavigate: (path: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPath,
  lang,
  onToggleLang,
  onNavigate,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = COPY[lang].nav;

  useEffect(() => {
    const root = document.documentElement;
    if (mobileOpen) {
      root.classList.add('mobile-menu-open');
    } else {
      root.classList.remove('mobile-menu-open');
    }
    return () => root.classList.remove('mobile-menu-open');
  }, [mobileOpen]);

  const handleLinkClick = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(path);
  };

  const navItems = [
    { path: '/work', label: t.work },
    { path: '/about', label: t.about },
    { path: '/approach', label: t.approach },
    { path: '/contact', label: t.contact },
  ];

  const switchLabel =
    lang === 'en' ? 'Switch language to Spanish (Español)' : 'Cambiar idioma a inglés (English)';

  return (
    <header className="site-header">
      <a
        href="/"
        onClick={(e) => handleLinkClick(e, '/')}
        className="brand"
        aria-label={`${BRAND_PROFILE.fullName}, ${lang === 'es' ? 'inicio' : 'home'}`}
      >
        <BrandMark className="brand-mark text-[#f5f5f2]" />
      </a>

      {/* Staggered 6-band mobile curtain */}
      <div
        className="mobile-menu-bands"
        aria-hidden="true"
        style={{
          visibility: mobileOpen ? 'visible' : 'hidden',
          pointerEvents: mobileOpen ? 'auto' : 'none',
        }}
      >
        {[0, 1, 2, 3, 4, 5].map((band) => (
          <div key={band} className="mobile-menu-band">
            <span
              style={{
                transform: mobileOpen ? 'scaleX(1)' : 'scaleX(0)',
                transitionDelay: `${band * 28}ms`,
              }}
            />
          </div>
        ))}
      </div>

      <nav
        className={`main-nav ${mobileOpen ? 'is-mobile-open' : ''}`}
        aria-label={lang === 'es' ? 'Navegación principal' : 'Main navigation'}
      >
        {navItems.map((item) => {
          const isCurrent =
            currentPath === item.path ||
            (item.path === '/work' && currentPath.startsWith('/work/'));
          return (
            <a
              key={item.path}
              href={item.path}
              onClick={(e) => handleLinkClick(e, item.path)}
              aria-current={isCurrent ? 'page' : undefined}
            >
              <RollText text={item.label} />
            </a>
          );
        })}

        <div className="menu-socials">
          <a
            href={BRAND_PROFILE.instagramUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={`Instagram @${BRAND_PROFILE.instagramHandle}`}
          >
            <InstagramIcon />
          </a>
          <a
            href={BRAND_PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={`GitHub ${BRAND_PROFILE.githubHandle}`}
          >
            <GitHubIcon />
          </a>
          <a
            href={BRAND_PROFILE.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={`LinkedIn ${BRAND_PROFILE.linkedinHandle}`}
          >
            <LinkedInIcon />
          </a>

          <button
            type="button"
            className="language-switch ml-auto"
            aria-label={switchLabel}
            title={lang === 'en' ? 'Español' : 'English'}
            onClick={() => {
              setMobileOpen(false);
              onToggleLang();
            }}
          >
            <TranslateIcon />
          </button>
        </div>
      </nav>

      <div className="header-cta flex items-center justify-end">
        <a
          href="/contact"
          onClick={(e) => handleLinkClick(e, '/contact')}
          className="button button-blue"
        >
          <RollText text={t.cta} />
        </a>
      </div>

      <button
        type="button"
        className="menu-toggle"
        aria-expanded={mobileOpen}
        aria-label={
          mobileOpen
            ? lang === 'es'
              ? 'Cerrar menú de navegación'
              : 'Close navigation menu'
            : lang === 'es'
              ? 'Abrir menú de navegación'
              : 'Open navigation menu'
        }
        onClick={() => setMobileOpen((prev) => !prev)}
      >
        {mobileOpen ? (
          <svg className="menu-icon" viewBox="0 0 30 30" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M7 7L23 23M23 7L7 23" />
          </svg>
        ) : (
          <svg className="menu-icon" viewBox="0 0 30 30" fill="currentColor">
            <rect x="4" y="4" width="9" height="9" />
            <rect x="17" y="4" width="9" height="9" />
            <rect x="4" y="17" width="9" height="9" />
            <rect x="17" y="17" width="9" height="9" />
          </svg>
        )}
      </button>
    </header>
  );
};
