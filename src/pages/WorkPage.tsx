import React, { useState } from 'react';
import { DISCIPLINES, PROJECTS, COPY, type Language } from '../data/portfolioData';
import { filterProjectsByDiscipline, getDisciplineLabel, type ProjectCollection } from '../utils/portfolioLogic';
import { ProjectCard } from '../components/ProjectCard';
import { RollText } from '../components/RollText';

interface WorkPageProps {
  lang: Language;
  onNavigate: (path: string) => void;
}

const WORK_COPY: Record<
  Language,
  {
    eyebrow: string;
    lead: string;
    accent: string;
    desc: string;
    totalWord: string;
    shownWord: string;
    empty: string;
    colAll: string;
    colDev: string;
    colDesign: string;
  }
> = {
  en: {
    eyebrow: 'Selected Work · Collections',
    lead: 'Design &',
    accent: 'development.',
    desc: 'Divided across two core collections: Web & Software Development (organizations, team apps, institute portals) and Graphic Design & Visual Identity.',
    totalWord: 'projects',
    shownWord: 'projects shown',
    empty: 'No projects match this filter combination.',
    colAll: 'All Collections',
    colDev: 'Web & Software Development',
    colDesign: 'Graphic Design & Visual Identity',
  },
  es: {
    eyebrow: 'Proyectos · Colecciones',
    lead: 'Diseño y',
    accent: 'desarrollo.',
    desc: 'Dividido en dos colecciones: Desarrollo Web y Software (organizaciones, aplicaciones en equipo, portales educativos) y Diseño Gráfico e Identidad Visual.',
    totalWord: 'proyectos',
    shownWord: 'proyectos mostrados',
    empty: 'No hay proyectos para esta combinación de filtros.',
    colAll: 'Todas las colecciones',
    colDev: 'Desarrollo Web y Software',
    colDesign: 'Diseño Gráfico e Identidad',
  },
};

export const WorkPage: React.FC<WorkPageProps> = ({ lang, onNavigate }) => {
  const [activeCollection, setActiveCollection] = useState<'all' | ProjectCollection>('all');
  const [activeDiscipline, setActiveDiscipline] = useState('All');
  const filtered = filterProjectsByDiscipline(PROJECTS, activeDiscipline, activeCollection);
  const w = WORK_COPY[lang];

  return (
    <div className="projects-page">
      <div className="case-glow" aria-hidden="true" />

      <section className="projects-intro section-pad">
        <p className="eyebrow">{w.eyebrow}</p>
        <div className="projects-intro-row">
          <h1>
            {w.lead} <br />
            <em>{w.accent}</em>
          </h1>
          <div className="projects-intro-copy">
            <p>{w.desc}</p>
            <p className="eyebrow">
              {PROJECTS.length} {w.totalWord}
            </p>
          </div>
        </div>
      </section>

      <section className="projects-archive section-pad" aria-label={lang === 'es' ? 'Todos los proyectos' : 'All work'}>
        <div
          className="project-collection-tabs"
          role="tablist"
          aria-label={lang === 'es' ? 'Colecciones de proyectos' : 'Project collections'}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCollection === 'all'}
            onClick={() => {
              setActiveCollection('all');
              setActiveDiscipline('All');
            }}
          >
            <RollText text={w.colAll} />
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeCollection === 'development'}
            onClick={() => {
              setActiveCollection('development');
              setActiveDiscipline('All');
            }}
          >
            <RollText text={w.colDev} />
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeCollection === 'visual-design'}
            onClick={() => {
              setActiveCollection('visual-design');
              setActiveDiscipline('All');
            }}
          >
            <RollText text={w.colDesign} />
          </button>
        </div>

        <div className="project-filter-bar">
          <div
            className="project-filters"
            role="group"
            aria-label={lang === 'es' ? 'Filtrar proyectos por disciplina' : 'Filter projects by discipline'}
          >
            {DISCIPLINES.map((disc) => (
              <button
                key={disc}
                type="button"
                aria-pressed={activeDiscipline === disc}
                onClick={() => setActiveDiscipline(disc)}
              >
                <RollText text={getDisciplineLabel(disc, lang)} />
              </button>
            ))}
          </div>
          <div role="status" className="eyebrow project-filter-count tabular-nums">
            {filtered.length} {w.shownWord}
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="empty-projects">{w.empty}</p>
        ) : (
          <div key={`${activeCollection}-${activeDiscipline}`} className="projects-grid fade-swap">
            {filtered.map((project, idx) => (
              <ProjectCard
                key={project.slug}
                project={project}
                lang={lang}
                onNavigate={onNavigate}
                variant={idx % 3 === 0 && activeDiscipline === 'All' && activeCollection === 'all' ? 'featured' : 'grid'}
                align={idx % 6 === 0 ? 'right' : 'left'}
                viewLabel={COPY[lang].selectedWork.viewLabel}
                headingLevel="h2"
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
