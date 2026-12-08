import React, { useState } from 'react';
import { COPY, PROJECTS, type Language } from '../data/portfolioData';
import { ProjectCard } from './ProjectCard';
import { RollText } from './RollText';

interface ApproachSectionProps {
  lang: Language;
  onNavigate: (path: string) => void;
}

export const ApproachSection: React.FC<ApproachSectionProps> = ({ lang, onNavigate }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const t = COPY[lang].approach;
  const activeTab = t.tabs[activeIndex];
  const activeProject =
    PROJECTS.find((p) => p.slug === activeTab.projectSlug) || PROJECTS[1];

  return (
    <section className="expertise section-pad" aria-labelledby="approach-heading">
      <div className="expertise-glow" aria-hidden="true" />
      <p className="eyebrow">{t.eyebrow}</p>
      <h2 id="approach-heading" className="approach-title">
        {t.titleLead} <br />
        <em>{t.titleAccent}</em>
      </h2>

      <div className="expertise-content">
        <div className="expertise-intro">
          <p>{t.intro}</p>
          <div key={activeProject.slug} className="expertise-preview fade-swap">
            <ProjectCard
              project={activeProject}
              lang={lang}
              onNavigate={onNavigate}
              viewLabel={COPY[lang].selectedWork.viewLabel}
              headingLevel="h3"
            />
          </div>
        </div>

        <div className="expertise-list">
          <div
            role="tablist"
            aria-label={lang === 'es' ? 'Disciplinas de diseño' : 'Design disciplines'}
          >
            {t.tabs.map((tab, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`tab-${tab.id}`}
                  aria-selected={isSelected}
                  aria-controls={`panel-${tab.id}`}
                  onClick={() => setActiveIndex(idx)}
                >
                  <span className="expertise-number">{tab.num}</span>
                  <span>
                    <RollText text={tab.lead} />{' '}
                    <em>
                      <RollText text={tab.accent} />
                    </em>
                  </span>
                </button>
              );
            })}
          </div>

          <div
            key={activeTab.id}
            role="tabpanel"
            id={`panel-${activeTab.id}`}
            aria-labelledby={`tab-${activeTab.id}`}
            className="fade-swap"
          >
            {activeTab.description}
          </div>

          <a
            href={`/approach#${activeTab.id}`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(`/approach#${activeTab.id}`);
            }}
            className="button expertise-more"
          >
            <RollText text={t.cta} />
          </a>
        </div>
      </div>
    </section>
  );
};
