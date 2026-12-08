import React from 'react';
import {
  COPY,
  INTERNSHIP_DETAILS,
  type Language,
} from '../data/portfolioData';
import { ArrowUpRight, ClientLogoSvg } from './BrandMark';
import { RollText } from './RollText';

interface TestimonialsSectionProps {
  lang: Language;
  onNavigate?: (path: string) => void;
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({ lang, onNavigate }) => {
  const t = COPY[lang].collaborations;

  return (
    <section className="testimonials section-pad" aria-labelledby="collaborations-heading">
      <div className="testimonials-heading">
        <p className="eyebrow">{t.eyebrow}</p>
        <h2 id="collaborations-heading">
          {t.titleLead} <br />
          <em>{t.titleAccent}</em>
        </h2>
        <p className="mt-6 text-[16px] leading-relaxed text-[#afb1b6] max-w-sm">
          {t.description}
        </p>

        <div className="mt-8">
          <a
            href="/work"
            onClick={(e) => {
              if (!onNavigate) return;
              e.preventDefault();
              onNavigate('/work');
            }}
            className="button"
          >
            <RollText text={t.cta} />
          </a>
        </div>
      </div>

      <div className="testimonials-content">
        <div className="collab-grid">
          {t.items.map((item) => {
            const targetHref = item.projectSlug ? `/work/${item.projectSlug}` : '/about#internship';

            return (
              <a
                key={item.id}
                href={targetHref}
                onClick={(e) => {
                  if (!onNavigate) return;
                  e.preventDefault();
                  onNavigate(targetHref);
                }}
                className="collab-card"
              >
                <div className="collab-card-top">
                  <span className="eyebrow text-[#17c1fe]">{item.kind}</span>
                  <ArrowUpRight className="arrow-icon collab-arrow" />
                </div>
                <h3>{item.name}</h3>
                <p className="collab-role">{item.role}</p>
                <p className="collab-summary">{item.summary}</p>
              </a>
            );
          })}
        </div>

        <div className="collab-internship-strip">
          <div className="collab-internship-head">
            <a
              href={INTERNSHIP_DETAILS.companyUrl}
              target="_blank"
              rel="noreferrer"
              className="collab-internship-brand"
              aria-label={`${INTERNSHIP_DETAILS.company} (${lang === 'es' ? 'abrir sitio web en nueva pestaña' : 'visit website in new tab'})`}
            >
              <ClientLogoSvg id="dextero" name="Dextero" variant="compact" />
              <div className="collab-internship-meta">
                <span className="eyebrow">{t.internshipLabel}</span>
                <strong>{INTERNSHIP_DETAILS.company}</strong>
                <span>
                  {INTERNSHIP_DETAILS.position[lang]} · {INTERNSHIP_DETAILS.duration[lang]}
                </span>
              </div>
            </a>

            <a
              href={INTERNSHIP_DETAILS.companyUrl}
              target="_blank"
              rel="noreferrer"
              className="collab-internship-link"
            >
              <RollText text="dextero.in" />
              <ArrowUpRight className="arrow-icon" />
            </a>
          </div>
          <ul
            className="collab-tech-list"
            aria-label={
              lang === 'es'
                ? 'Tecnologías utilizadas durante las prácticas'
                : 'Technologies used during internship'
            }
          >
            {INTERNSHIP_DETAILS.technologies.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
