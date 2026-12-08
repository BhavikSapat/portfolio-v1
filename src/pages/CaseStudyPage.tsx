import React, { useState } from 'react';
import { PROJECTS, COPY, type Language } from '../data/portfolioData';
import { getDisciplineLabel } from '../utils/portfolioLogic';
import { HoverPixelImage } from '../components/HoverPixelImage';
import { ProjectCard } from '../components/ProjectCard';
import { RollText } from '../components/RollText';
import { ArrowUpRight, ClientLogoSvg } from '../components/BrandMark';

interface CaseStudyPageProps {
  slug: string;
  lang: Language;
  onNavigate: (path: string) => void;
}

const CASE_COPY: Record<
  Language,
  {
    back: string;
    disciplines: string;
    role: string;
    liveSite: string;
    context: string;
    dirLead: string;
    dirAccent: string;
    palette: string;
    tools: string;
    next: string;
  }
> = {
  en: {
    back: 'Back to work',
    disciplines: 'Category & Collection',
    role: 'Role & Contribution',
    liveSite: 'Visit live site',
    context: '01 / Overview',
    dirLead: 'Project',
    dirAccent: 'details.',
    palette: '02 / Visual palette',
    tools: '03 / Technologies & Tools',
    next: 'Next project',
  },
  es: {
    back: 'Volver a proyectos',
    disciplines: 'Categoría y Colección',
    role: 'Rol y Contribución',
    liveSite: 'Ver sitio en vivo',
    context: '01 / Resumen',
    dirLead: 'Detalles del',
    dirAccent: 'proyecto.',
    palette: '02 / Paleta visual',
    tools: '03 / Tecnologías y Herramientas',
    next: 'Siguiente proyecto',
  },
};

export const CaseStudyPage: React.FC<CaseStudyPageProps> = ({ slug, lang, onNavigate }) => {
  const [activeColorIdx, setActiveColorIdx] = useState(0);
  const projectIndex = PROJECTS.findIndex((p) => p.slug === slug);
  const project = projectIndex >= 0 ? PROJECTS[projectIndex] : PROJECTS[0];
  const nextProject = PROJECTS[(Math.max(0, projectIndex) + 1) % PROJECTS.length];
  const c = CASE_COPY[lang];

  const summary = lang === 'es' ? project.summaryEs : project.summaryEn;
  const story = lang === 'es' ? project.storyEs : project.storyEn;
  const role = lang === 'es' ? project.roleEs : project.roleEn;

  return (
    <article className="case-page">
      <div className="case-glow" aria-hidden="true" />

      <header className="case-intro section-pad">
        <a
          href="/work"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/work');
          }}
          className="back-link"
        >
          ← <RollText text={c.back} />
        </a>

        <h1>{project.title}</h1>

        <div className="case-intro-row">
          <div className="case-heading">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              {project.slug === 'bitbusters' && (
                <ClientLogoSvg id="bitbusters" name="BITBUSTERS" variant="compact" />
              )}
              {project.slug === 'nst-website' && (
                <ClientLogoSvg id="nst" name="NST" variant="compact" />
              )}
              {(project.slug === 'dnyanai-website' || project.slug === 'dnyanai-promotional') && (
                <ClientLogoSvg id="dnyanai" name="DNYANAI" variant="compact" />
              )}
              {project.slug === 'pracx-music-artwork' && (
                <ClientLogoSvg id="pracx" name="PRACX" variant="compact" />
              )}
              {project.slug === 'brand-identity-collection' && (
                <>
                  <ClientLogoSvg id="bitbusters" name="BITBUSTERS" variant="compact" />
                  <ClientLogoSvg id="dnyanai" name="DNYANAI" variant="compact" />
                  <ClientLogoSvg id="mosaic" name="MOSAIC" variant="compact" />
                </>
              )}
              <p className="eyebrow">
                {project.client} · {project.year}
              </p>
            </div>
            <p className="mt-4 text-lg text-[#afb1b6] max-w-xl leading-relaxed">
              {summary}
            </p>
            {project.liveUrl && (
              <div className="mt-6">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="button button-blue"
                >
                  <RollText text={c.liveSite} />
                  <ArrowUpRight className="arrow-icon" />
                </a>
              </div>
            )}
          </div>
          <div className="case-info">
            <div>
              <p className="eyebrow mb-1">{c.role}</p>
              <p className="text-[#f5f5f2]">{role}</p>
            </div>
            <div>
              <p className="eyebrow mb-1">{c.disciplines}</p>
              <p className="text-[#afb1b6]">
                {project.disciplines.map((d) => getDisciplineLabel(d, lang)).join(' · ')}
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="case-cover">
        <HoverPixelImage src={project.imageSrc} alt={project.imageAlt} loading="eager" />
      </div>

      <section className="case-story section-pad">
        <p className="eyebrow">{c.context}</p>
        <div>
          <h2>
            {c.dirLead} <em>{c.dirAccent}</em>
          </h2>
          <p>{story}</p>
        </div>
      </section>

      {project.palette.length > 0 && (
        <section
          className="case-palette section-pad"
          aria-label={lang === 'es' ? 'Paleta de colores del proyecto' : 'Project color palette'}
        >
          <p className="eyebrow mb-6">{c.palette}</p>
          <ul className="case-palette-cards">
            {project.palette.map((swatch, idx) => {
              const isLight = /^#[def]/i.test(swatch.hex);
              return (
                <li key={swatch.hex} data-active={activeColorIdx === idx}>
                  <button
                    type="button"
                    className="color-card"
                    onClick={() => setActiveColorIdx(idx)}
                    style={{
                      backgroundColor: swatch.hex,
                      color: isLight ? '#000000' : '#f5f5f2',
                    }}
                  >
                    <span className="text-xs font-mono tabular-nums uppercase opacity-80">
                      {swatch.hex}
                    </span>
                    <span className="text-sm mt-2 font-medium">{swatch.name}</span>
                    <span className="color-card-sample" aria-hidden="true">
                      Aa
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="case-story section-pad">
        <p className="eyebrow">{c.tools}</p>
        <div>
          <ul className="flex flex-wrap gap-3 list-none p-0 m-0">
            {project.tools.map((tool) => (
              <li
                key={tool}
                className="px-4 py-2 border border-[#ffffff30] bg-[#ffffff05] text-sm text-[#f5f5f2]"
              >
                {tool}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        className="next-project section-pad"
        aria-label={lang === 'es' ? 'Siguiente proyecto' : 'Next project'}
      >
        <h2 className="eyebrow next-project-heading">{c.next}</h2>
        <ProjectCard
          project={nextProject}
          lang={lang}
          onNavigate={onNavigate}
          variant="featured"
          viewLabel={COPY[lang].selectedWork.viewLabel}
        />
      </section>
    </article>
  );
};
