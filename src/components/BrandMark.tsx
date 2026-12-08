import React from 'react';
import { BRAND_LOGO_ASSETS } from '../data/portfolioData';
import {
  BRAND_LOGO_VIEWBOX_HEIGHT,
  BRAND_LOGO_VIEWBOX_WIDTH,
  RIBBON_LOWER_CONTOUR,
  RIBBON_UPPER_CONTOUR,
  contourToSvgPath,
} from '../utils/brandLogoGeometry';

const UPPER_RIBBON_PATH = contourToSvgPath(RIBBON_UPPER_CONTOUR);
const LOWER_RIBBON_PATH = contourToSvgPath(RIBBON_LOWER_CONTOUR);

export const BrandMark: React.FC<{ className?: string }> = ({ className = 'brand-mark' }) => (
  <svg
    className={className}
    viewBox={`0 0 ${BRAND_LOGO_VIEWBOX_WIDTH} ${BRAND_LOGO_VIEWBOX_HEIGHT}`}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {/* Precision 2-ribbon interlocking BS monogram */}
    <path d={UPPER_RIBBON_PATH} fill="currentColor" />
    <path d={LOWER_RIBBON_PATH} fill="currentColor" />
  </svg>
);

export const TranslateIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    className={className}
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="square"
    strokeLinejoin="miter"
    aria-hidden="true"
  >
    <path d="M5 8l6 6" />
    <path d="M4 14l6-6 2-3" />
    <path d="M2 5h12" />
    <path d="M7 2h1" />
    <path d="M22 22l-5-10-5 10" />
    <path d="M14 18h6" />
  </svg>
);

export const ArrowUpRight: React.FC<{ className?: string }> = ({ className = 'arrow-icon' }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M7 5H19V17H17V8.41L6.71 18.71L5.29 17.29L15.59 7H7V5Z"
      fill="currentColor"
    />
  </svg>
);

export const InstagramIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" />
    <circle cx="12" cy="12" r="4.5" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);

export const GitHubIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
    />
  </svg>
);

export const LinkedInIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M6.5 8.5H3.5V20.5H6.5V8.5ZM5 3.5C4 3.5 3.2 4.3 3.2 5.3C3.2 6.3 4 7.1 5 7.1C6 7.1 6.8 6.3 6.8 5.3C6.8 4.3 6 3.5 5 3.5ZM20.5 13.5C20.5 10.2 18.7 8.2 15.8 8.2C14.1 8.2 13 9.1 12.5 9.9V8.5H9.6V20.5H12.6V14.2C12.6 12.6 13.5 11.4 15 11.4C16.5 11.4 17.4 12.5 17.4 14.2V20.5H20.5V13.5Z" />
  </svg>
);

export const ClientLogoSvg: React.FC<{
  id: string;
  name: string;
  variant?: 'marquee' | 'compact';
}> = ({ id, name, variant = 'marquee' }) => {
  const isCompact = variant === 'compact';

  switch (id) {
    case 'bitbusters':
      return (
        <span
          className={`brand-logo-wrap ${isCompact ? 'is-compact' : 'is-marquee'}`}
          data-brand-logo="bitbusters"
        >
          <img
            src={BRAND_LOGO_ASSETS.bitbusters}
            alt={isCompact ? `${name} emblem` : name}
            className="brand-logo-img brand-logo-bitbusters"
          />
          {!isCompact && <span className="brand-wordmark">BITBUSTERS</span>}
        </span>
      );
    case 'dextero':
      return (
        <span
          className={`brand-logo-wrap ${isCompact ? 'is-compact' : 'is-marquee'}`}
          data-brand-logo="dextero"
        >
          <img
            src={BRAND_LOGO_ASSETS.dextero}
            alt={name}
            className="brand-logo-img brand-logo-dextero"
          />
        </span>
      );
    case 'mosaic':
      return (
        <span
          className={`brand-logo-wrap ${isCompact ? 'is-compact' : 'is-marquee'}`}
          data-brand-logo="mosaic"
        >
          <img
            src={BRAND_LOGO_ASSETS.mosaic}
            alt={name}
            className="brand-logo-img brand-logo-mosaic"
          />
        </span>
      );
    case 'dnyanai':
      return (
        <span
          className={`brand-logo-wrap ${isCompact ? 'is-compact' : 'is-marquee'}`}
          data-brand-logo="dnyanai"
        >
          <img
            src={BRAND_LOGO_ASSETS.dnyanai}
            alt={name}
            className="brand-logo-img brand-logo-dnyanai"
          />
        </span>
      );
    case 'nst':
      return (
        <span
          className={`brand-logo-wrap ${isCompact ? 'is-compact' : 'is-marquee'}`}
          data-brand-logo="nst"
        >
          <img
            src={BRAND_LOGO_ASSETS.nst}
            alt={name}
            className="brand-logo-img brand-logo-nst"
          />
        </span>
      );
    case 'pracx':
    default:
      return (
        <span
          className={`brand-logo-wrap ${isCompact ? 'is-compact' : 'is-marquee'}`}
          data-brand-logo="pracx"
        >
          <img
            src={BRAND_LOGO_ASSETS.pracx}
            alt={name}
            className="brand-logo-img brand-logo-pracx"
          />
        </span>
      );
  }
};
