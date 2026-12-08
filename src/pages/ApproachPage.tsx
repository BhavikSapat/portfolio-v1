import React from 'react';
import {
  APPROACH_PROCESS,
  APPROACH_SERVICES,
  PROJECTS,
  COPY,
  type Language,
} from '../data/portfolioData';
import { ArrowUpRight } from '../components/BrandMark';
import { ProjectCard } from '../components/ProjectCard';
import { RollText } from '../components/RollText';

interface ApproachPageProps {
  lang: Language;
  onNavigate: (path: string) => void;
}

const APPROACH_PAGE_COPY: Record<
  Language,
  {
    eyebrow: string;
    lead: string;
    accent: string;
    intro: string;
    collab: string;
    talk: string;
    viewWork: string;
    processEyebrow: string;
  }
> = {
  en: {
    eyebrow: 'Capabilities & Approach',
    lead: 'Analyze. Design.',
    accent: 'Build. Repeat.',
    intro:
      'Three complementary capabilities uniting UI/UX & visual design, modern web & Electron software development, and creative brand direction.',
    collab: 'Let’s collaborate',
    talk: 'Discuss a project',
    viewWork: 'View my work',
    processEyebrow: 'Process Cycle',
  },
  es: {
    eyebrow: 'Capacidades y Enfoque',
    lead: 'Analiza. Diseña.',
    accent: 'Construye. Repite.',
    intro:
      'Tres pilares complementarios que unen diseño UI/UX y visual, desarrollo web y de escritorio con Electron, y dirección creativa de marca.',
    collab: 'Colaboremos',
    talk: 'Hablemos',
    viewWork: 'Ver mis proyectos',
    processEyebrow: 'Ciclo de Trabajo',
  },
};

export const ApproachPage: React.FC<ApproachPageProps> = ({ lang, onNavigate }) => {
  const ap = APPROACH_PAGE_COPY[lang];

  return (
    <div className="services-page">
      <div className="case-glow" aria-hidden="true" />

      <section className="services-intro section-pad">
        <p className="eyebrow">{ap.eyebrow}</p>
        <div className="services-intro-row">
          <h1>
            {ap.lead} <br />
            <em>{ap.accent}</em>
          </h1>
          <div className="services-intro-copy">
            <p>{ap.intro}</p>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact');
              }}
              className="text-link inline-block"
            >
              <RollText text={ap.collab} /> <ArrowUpRight className="arrow-icon" />
            </a>
          </div>
        </div>

        <nav
          className="service-index"
          aria-label={lang === 'es' ? 'Tres pilares de capacidad' : 'Three capability pillars'}
        >
          {APPROACH_SERVICES.map((svc) => (
            <a key={svc.id} href={`#${svc.id}`}>
              <span className="eyebrow">{svc.num}</span>
              <span>
                {svc.titleLead[lang]} <em>{svc.titleAccent[lang]}</em>
              </span>
              <ArrowUpRight className="arrow-icon" />
            </a>
          ))}
        </nav>

        <div className="process-strip">
          <p className="eyebrow mb-6">{ap.processEyebrow}</p>
          <div className="process-grid">
            {APPROACH_PROCESS.map((item) => (
              <div key={item.step} className="process-card">
                <span className="eyebrow text-[#17c1fe]">{item.step}</span>
                <h3>{item.title[lang]}</h3>
                <p>{item.body[lang]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {APPROACH_SERVICES.map((svc) => {
        const exampleProject =
          PROJECTS.find((p) => p.slug === svc.projectSlug) || PROJECTS[0];
        const deliverables = svc.deliverables[lang];

        return (
          <section key={svc.id} id={svc.id} className="service-detail section-pad">
            <div className="service-heading">
              <div className="service-heading-title">
                <p className="eyebrow">
                  {svc.num} / {`${svc.titleLead[lang]} ${svc.titleAccent[lang]}`.toUpperCase()}
                </p>
                <h2>
                  {svc.titleLead[lang]} <em>{svc.titleAccent[lang]}</em>
                </h2>
              </div>
            </div>

            <div className="service-example">
              <ProjectCard
                project={exampleProject}
                lang={lang}
                onNavigate={onNavigate}
                viewLabel={COPY[lang].selectedWork.viewLabel}
                headingLevel="h3"
              />
            </div>

            <div className="service-details">
              <p className="service-summary">{svc.summary[lang]}</p>

              <div className="service-deliverables">
                <p>{svc.deliverablesHeading[lang]}</p>
                <ul>
                  {deliverables.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="service-actions">
                <a
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/contact');
                  }}
                  className="button button-blue"
                >
                  <RollText text={ap.talk} />
                </a>
                <a
                  href="/work"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/work');
                  }}
                  className="button"
                >
                  <RollText text={ap.viewWork} />
                </a>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
};
