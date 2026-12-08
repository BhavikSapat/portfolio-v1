import React, { useEffect, useRef, useState } from 'react';
import { COPY, CLIENT_LOGOS, INTERNSHIP_DETAILS, type Language } from '../data/portfolioData';
import { computeHeroStageState } from '../utils/portfolioLogic';
import { ClientLogoSvg } from './BrandMark';
import { HeroChrome3D } from './HeroChrome3D';
import { HeroCommentsPanel } from './HeroCommentsPanel';
import { RollText } from './RollText';

interface HeroStageProps {
  lang: Language;
  onNavigate: (path: string) => void;
}

export const HeroStage: React.FC<HeroStageProps> = ({ lang, onNavigate }) => {
  const heroRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth <= 800 : false
  );

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const el = heroRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const scrolled = Math.max(0, -rect.top);
      const next = Math.max(0, Math.min(1, scrolled / totalScrollable));
      setProgress(next);
      setIsMobile(window.innerWidth <= 800);
    };

    const onScrollOrResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, []);

  const t = COPY[lang].hero;
  const state = computeHeroStageState(progress, isMobile);
  const chapterClasses = ['story-idea', 'story-identity', 'story-experience', 'story-outro'];

  return (
    <section
      ref={heroRef}
      className="hero"
      aria-label={lang === 'es' ? 'Introducción' : 'Introduction'}
    >
      <div className="hero-stage">
        <div className="home-glow" aria-hidden="true" />
        <div className="hero-grain" aria-hidden="true" />
        <div className="story-grid" aria-hidden="true">
          {Array.from({ length: 13 }).map((_, idx) => (
            <i key={idx} />
          ))}
        </div>

        <div
          className="story-light"
          aria-hidden="true"
          style={{
            opacity: state.storyLightOpacity,
            transform: `translate(${state.logoOffsetXPercent * 0.5}vw, ${state.logoOffsetYPercent * 0.3}vh)`,
          }}
        />

        {/* Initial Hero Headline & CTA */}
        <div
          className="hero-copy-anchor"
          style={{
            opacity: state.heroCopyOpacity,
            filter: state.heroCopyBlurPx > 0 ? `blur(${state.heroCopyBlurPx}px)` : undefined,
          }}
        >
          <div className="hero-copy" aria-hidden={!state.heroCopyInteractive}>
            <h1>
              <span className="hero-line">
                <span>{t.line1}</span>
              </span>
              <span className="hero-line">
                <span>
                  {t.line2Prefix}
                  <em>{t.line2Accent}</em>
                </span>
              </span>
            </h1>
            <p>{t.subtitle}</p>
            <a
              href="/contact"
              tabIndex={state.heroCopyInteractive ? 0 : -1}
              onClick={(e) => {
                e.preventDefault();
                if (state.heroCopyInteractive) onNavigate('/contact');
              }}
              className="button"
            >
              <RollText text={t.cta} />
            </a>
          </div>
        </div>

        {/* Right-side Visitor Notes & Submission Integrated into Hero Grid */}
        <HeroCommentsPanel
          lang={lang}
          interactive={state.heroCopyInteractive}
          opacity={state.heroCopyOpacity}
          blurPx={state.heroCopyBlurPx}
          variant="hero-rail"
        />

        {/* Collaborations & Projects Marquee */}
        <div
          className="hero-clients"
          role="region"
          aria-label={
            lang === 'es'
              ? 'Colaboraciones y Proyectos Seleccionados'
              : 'Selected Collaborations & Projects'
          }
          style={{
            opacity: state.clientsOpacity,
            pointerEvents: state.clientsOpacity > 0.2 ? 'auto' : 'none',
          }}
        >
          <div className="clients" style={{ '--client-count': CLIENT_LOGOS.length } as React.CSSProperties}>
            <div className="clients-track">
              <ul className="clients-list">
                {CLIENT_LOGOS.map((client) => (
                  <li key={client.id} className="client-logo" data-client={client.id}>
                    {client.id === 'dextero' ? (
                      <a
                        href={INTERNSHIP_DETAILS.companyUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${INTERNSHIP_DETAILS.company} — dextero.in`}
                      >
                        <ClientLogoSvg id={client.id} name={client.name} />
                      </a>
                    ) : (
                      <ClientLogoSvg id={client.id} name={client.name} />
                    )}
                  </li>
                ))}
              </ul>
              <ul className="clients-list" aria-hidden="true">
                {CLIENT_LOGOS.map((client) => (
                  <li key={`${client.id}-dup`} className="client-logo" data-client={client.id}>
                    <ClientLogoSvg id={client.id} name={client.name} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* 3D Interactive Monogram Stage */}
        <div
          className="hero-chrome"
          style={{
            opacity: state.logoOpacity,
            left: '50%',
            right: 'auto',
            top: '50%',
            transform: `translate(calc(-50% + ${state.logoOffsetXPercent}vw), calc(-50% + ${state.logoOffsetYPercent}vh)) scale(${state.logoScale})`,
            transition: 'opacity 0.25s linear',
          }}
        >
          <HeroChrome3D
            scrollRotX={state.logoScrollRotX}
            scrollRotY={state.logoScrollRotY}
            interactive={state.logoOpacity > 0.25}
            orbitHint={t.orbitHint}
          />
        </div>

        {/* 4 Scroll-Choreographed Story Chapters */}
        <div className="story-chapters">
          {t.chapters.map((chapter, idx) => {
            const c = state.chapters[idx];
            return (
              <article
                key={idx}
                className={`story-chapter ${chapterClasses[idx]}`}
                aria-hidden={!c.active}
                style={{
                  opacity: c.opacity,
                  filter: c.blurPx > 0.2 ? `blur(${c.blurPx}px)` : undefined,
                  transform: `translate3d(0, ${c.translateY}px, 0)`,
                }}
              >
                <h2>
                  <span className="hero-line">
                    <span>{chapter.lead}</span>
                  </span>
                  <span className="hero-line">
                    <span>
                      <em>{chapter.accent}</em>
                    </span>
                  </span>
                </h2>
                <p>{chapter.body}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
