import React, { useRef } from 'react';
import { ArrowUpRight } from './BrandMark';
import { HoverPixelImage } from './HoverPixelImage';
import { RollText } from './RollText';
import { getDisciplineLabel, type Language, type ProjectItem } from '../utils/portfolioLogic';

interface ProjectCardProps {
  project: ProjectItem;
  lang?: Language;
  onNavigate: (path: string) => void;
  variant?: 'featured' | 'grid';
  align?: 'left' | 'right';
  viewLabel?: string;
  headingLevel?: 'h2' | 'h3';
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  lang = 'en',
  onNavigate,
  variant = 'grid',
  align = 'right',
  viewLabel = 'View',
  headingLevel = 'h3',
}) => {
  const frameRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--pointer-x', `${x}px`);
    el.style.setProperty('--pointer-y', `${y}px`);
    el.setAttribute('data-pointer-active', 'true');
  };

  const handlePointerLeave = () => {
    const el = frameRef.current;
    if (!el) return;
    el.removeAttribute('data-pointer-active');
  };

  const HeadingTag = headingLevel;
  const isFeatured = variant === 'featured';

  return (
    <a
      href={`/work/${project.slug}`}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(`/work/${project.slug}`);
      }}
      className={`project-card ${isFeatured ? 'featured-project' : ''}`}
      data-format={project.format || 'landscape'}
      data-align={isFeatured ? align : undefined}
    >
      <div className="project-image">
        <div
          ref={frameRef}
          className="curved-image"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <div className="image-fallback">
            <HoverPixelImage
              src={project.imageSrc}
              alt={project.imageAlt}
              loading="lazy"
            />
          </div>
          <div className="image-action" aria-hidden="true">
            <span className="image-action-arrow">
              <ArrowUpRight />
            </span>
            <span className="image-action-label">
              <RollText text={viewLabel} />
            </span>
          </div>
        </div>

        <ul className="project-tags">
          {project.disciplines.map((tag) => (
            <li key={tag}>{getDisciplineLabel(tag, lang)}</li>
          ))}
        </ul>
      </div>

      <div className="project-meta">
        <HeadingTag>
          {project.title}
          {isFeatured && <ArrowUpRight className="arrow-icon ml-2 inline-block opacity-80" />}
        </HeadingTag>
        <time className="project-year" dateTime={project.year}>
          {project.year}
        </time>
      </div>
    </a>
  );
};
