import React from 'react';
import { BRAND_PROFILE, COPY, PROJECTS, type Language } from '../data/portfolioData';
import { HeroStage } from '../components/HeroStage';
import { HeroCommentsPanel } from '../components/HeroCommentsPanel';
import { ProjectCard } from '../components/ProjectCard';
import { RollText } from '../components/RollText';
import { ApproachSection } from '../components/ApproachSection';
import { TestimonialsSection } from '../components/TestimonialsSection';

interface HomePageProps {
  lang: Language;
  onNavigate: (path: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ lang, onNavigate }) => {
  const t = COPY[lang];
  const featured = PROJECTS.filter((p) => p.featuredHome);
  const p0 = featured[0];
  const pair1 = featured.slice(1, 3);
  const p3 = featured[3];
  const pair2 = featured.slice(4, 6);
  const pair3 = featured.slice(6, 8);

  return (
    <>
      <HeroStage lang={lang} onNavigate={onNavigate} />

      <div className="hero-notes-mobile-band section-pad">
        <HeroCommentsPanel
          lang={lang}
          interactive={true}
          opacity={1}
          blurPx={0}
          variant="mobile-flow"
        />
      </div>

      {/* 01 / Selected Work */}
      <section className="projects section-pad" aria-labelledby="selected-work-heading">
        <div className="section-heading">
          <h2 id="selected-work-heading">
            {t.selectedWork.titleLead} <br />
            <em>{t.selectedWork.titleAccent}</em>
          </h2>

          <div className="project-heading-actions">
            <p className="eyebrow">{t.selectedWork.counter}</p>
            <a
              href="/work"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/work');
              }}
              className="button"
            >
              <RollText text={t.selectedWork.cta} />
            </a>
          </div>
        </div>

        {p0 && (
          <ProjectCard
            project={p0}
            lang={lang}
            onNavigate={onNavigate}
            variant="featured"
            align="right"
            viewLabel={t.selectedWork.viewLabel}
          />
        )}

        <div className="projects-grid">
          {pair1.map((project) => (
            <ProjectCard
              key={project.slug}
              project={project}
              lang={lang}
              onNavigate={onNavigate}
              viewLabel={t.selectedWork.viewLabel}
            />
          ))}
        </div>

        {p3 && (
          <ProjectCard
            project={p3}
            lang={lang}
            onNavigate={onNavigate}
            variant="featured"
            align="left"
            viewLabel={t.selectedWork.viewLabel}
          />
        )}

        <div className="projects-grid">
          {pair2.map((project) => (
            <ProjectCard
              key={project.slug}
              project={project}
              lang={lang}
              onNavigate={onNavigate}
              viewLabel={t.selectedWork.viewLabel}
            />
          ))}
        </div>

        <div className="projects-grid">
          {pair3.map((project) => (
            <ProjectCard
              key={project.slug}
              project={project}
              lang={lang}
              onNavigate={onNavigate}
              viewLabel={t.selectedWork.viewLabel}
            />
          ))}
        </div>
      </section>

      {/* 02 / Behind Bhavik Sapat */}
      <section className="about section-pad" aria-labelledby="behind-heading">
        <p className="eyebrow">{t.behind.eyebrow}</p>
        <div>
          <h2 id="behind-heading">
            {t.behind.titleLead} <br />
            <em>{t.behind.titleAccent}</em>
          </h2>
          <p className="sand-motto-quote">“{BRAND_PROFILE.motto[lang]}”</p>
          <p>{t.behind.body}</p>
          <a
            href="/about"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/about');
            }}
            className="button"
          >
            <RollText text={t.behind.cta} />
          </a>
        </div>
      </section>

      {/* 03 / My Approach */}
      <ApproachSection lang={lang} onNavigate={onNavigate} />

      {/* 04 / Collaborations & Projects */}
      <TestimonialsSection lang={lang} onNavigate={onNavigate} />
    </>
  );
};
