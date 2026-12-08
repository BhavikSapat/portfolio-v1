import React, { useEffect, useState } from 'react';
import { BRAND_PROFILE, COPY, type Language } from '../data/portfolioData';
import { formatVisitorDuration } from '../utils/portfolioLogic';
import { ArrowUpRight } from './BrandMark';
import { FluidFooterSignature } from './FluidFooterSignature';
import { RollText } from './RollText';

interface FooterProps {
  lang: Language;
  onNavigate: (path: string) => void;
}

const SESSION_TIME_KEY = 'bs_visit_seconds';

function readStoredSeconds(): number {
  try {
    const raw = window.sessionStorage.getItem(SESSION_TIME_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
}

export const Footer: React.FC<FooterProps> = ({
  lang,
  onNavigate,
}) => {
  const t = COPY[lang].footer;
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(() => readStoredSeconds());

  useEffect(() => {
    let baseSeconds = readStoredSeconds();
    let activeStartMs = document.visibilityState === 'visible' ? Date.now() : 0;

    const flushElapsed = () => {
      if (activeStartMs > 0) {
        const deltaSec = Math.floor((Date.now() - activeStartMs) / 1000);
        if (deltaSec > 0) {
          baseSeconds += deltaSec;
          activeStartMs += deltaSec * 1000;
          try {
            window.sessionStorage.setItem(SESSION_TIME_KEY, String(baseSeconds));
          } catch {
            // Ignore storage restrictions
          }
          setElapsedSeconds(baseSeconds);
        }
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        activeStartMs = Date.now();
      } else {
        flushElapsed();
        activeStartMs = 0;
      }
    };

    const timerId = window.setInterval(flushElapsed, 1000);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      flushElapsed();
      window.clearInterval(timerId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const formattedTime = formatVisitorDuration(elapsedSeconds);

  return (
    <footer className="footer section-pad">
      <a
        href="/contact"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('/contact');
        }}
        className="footer-invitation"
      >
        <h2>
          {t.titleLead} <br />
          <em>{t.titleAccent}</em>
        </h2>
        <span aria-hidden="true">
          <ArrowUpRight className="w-[1em] h-[1em]" />
        </span>
      </a>

      <p className="footer-description">{t.description}</p>

      <a href={`mailto:${BRAND_PROFILE.email}`} className="footer-email">
        {BRAND_PROFILE.email}
      </a>

      <div className="footer-bottom">
        <p>{t.copyright}</p>

        <nav aria-label={lang === 'es' ? 'Redes sociales' : 'Social links'}>
          <a href={BRAND_PROFILE.instagramUrl} target="_blank" rel="noreferrer">
            <RollText text="Instagram" />
            <ArrowUpRight className="arrow-icon ml-1" />
          </a>
          <a href={BRAND_PROFILE.githubUrl} target="_blank" rel="noreferrer">
            <RollText text="GitHub" />
            <ArrowUpRight className="arrow-icon ml-1" />
          </a>
          <a href={BRAND_PROFILE.linkedinUrl} target="_blank" rel="noreferrer">
            <RollText text="LinkedIn" />
            <ArrowUpRight className="arrow-icon ml-1" />
          </a>
        </nav>

        <p className="footer-thanks">
          <span className="footer-heart" aria-hidden="true">❤️</span>
          <span>{t.thanks}</span>
          <span>
            <time className="footer-time" dateTime={`PT${elapsedSeconds}S`}>
              {formattedTime}
            </time>
            .
          </span>
        </p>
      </div>

      <a
        href="/"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('/');
        }}
        className="footer-signature"
        aria-label={`${BRAND_PROFILE.fullName}, ${lang === 'es' ? 'volver al inicio' : 'back to home'}`}
      >
        <FluidFooterSignature text={BRAND_PROFILE.signature} />
      </a>
    </footer>
  );
};
