import React from 'react';
import { BRAND_PROFILE, type Language } from '../data/portfolioData';
import { GitHubIcon, InstagramIcon, LinkedInIcon, TranslateIcon } from './BrandMark';

interface SideRailsProps {
  lang: Language;
  onToggleLang: () => void;
}

export const SideRails: React.FC<SideRailsProps> = ({ lang, onToggleLang }) => {
  const switchLabel =
    lang === 'en' ? 'Switch language to Spanish (Español)' : 'Cambiar idioma a inglés (English)';

  return (
    <aside
      className="social-rail"
      aria-label={
        lang === 'es'
          ? `Encuentra a ${BRAND_PROFILE.fullName} en redes`
          : `Find ${BRAND_PROFILE.fullName} online`
      }
    >
      <div className="social-rail-links">
        <a
          href={BRAND_PROFILE.instagramUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`Instagram @${BRAND_PROFILE.instagramHandle} (${lang === 'es' ? 'nueva pestaña' : 'new tab'})`}
          title={`@${BRAND_PROFILE.instagramHandle}`}
        >
          <InstagramIcon />
        </a>

        <a
          href={BRAND_PROFILE.githubUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`GitHub ${BRAND_PROFILE.githubHandle} (${lang === 'es' ? 'nueva pestaña' : 'new tab'})`}
          title={`github.com/${BRAND_PROFILE.githubHandle}`}
        >
          <GitHubIcon />
        </a>

        <a
          href={BRAND_PROFILE.linkedinUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`LinkedIn ${BRAND_PROFILE.linkedinHandle} (${lang === 'es' ? 'nueva pestaña' : 'new tab'})`}
          title={`linkedin.com/in/${BRAND_PROFILE.linkedinHandle}`}
        >
          <LinkedInIcon />
        </a>
      </div>

      <button
        type="button"
        className="language-switch"
        aria-label={switchLabel}
        title={lang === 'en' ? 'Español' : 'English'}
        onClick={onToggleLang}
      >
        <TranslateIcon />
      </button>
    </aside>
  );
};
