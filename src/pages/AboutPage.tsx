import React, { useEffect, useRef, useState } from 'react';
import {
  BRAND_PROFILE,
  INTERNSHIP_DETAILS,
  TIMELINE_ITEMS,
  type Language,
} from '../data/portfolioData';
import { ArrowUpRight, ClientLogoSvg } from '../components/BrandMark';
import { RollText } from '../components/RollText';

interface AboutPageProps {
  lang: Language;
  onNavigate: (path: string) => void;
}

const ABOUT_COPY: Record<
  Language,
  {
    eyebrow: string;
    hi: string;
    intro: string;
    ctaContact: string;
    storyEyebrow: string;
    storyLead: string;
    storyAccent: string;
    storyBody1: string;
    storyBody2: string;
    storyBody3: string;
    ctaWork: string;
    internshipEyebrow: string;
    internshipLead: string;
    internshipAccent: string;
    techHeading: string;
    journeyEyebrow: string;
    journeyLead: string;
    journeyAccent: string;
    journeyCaption: string;
    positioningEyebrow: string;
    positioningQuote: string;
  }
> = {
  en: {
    eyebrow: 'About',
    hi: 'Hi, I’m',
    intro: `I’m ${BRAND_PROFILE.fullName}, a Creative Developer and Designer based on ${BRAND_PROFILE.location.en}, building digital experiences that combine thoughtful design with functional technology.`,
    ctaContact: 'Let’s collaborate',
    storyEyebrow: '01 / Background & Practice',
    storyLead: 'Curiosity after 10th,',
    storyAccent: 'to building products.',
    storyBody1:
      'My journey into technology began after completing my 10th standard, when I started exploring coding during my free time. As I progressed through my Diploma in Computer Engineering at VES Polytechnic, I realized I wanted more practical exposure than traditional classroom learning offered—which pushed me to explore technologies, experiment with ideas and build projects independently.',
    storyBody2:
      'Today, I work across web development, desktop application development, UI/UX design and graphic design—building and collaborating on scalable, user-friendly digital products through BITBUSTERS.',
    storyBody3:
      'I enjoy taking an idea from its initial concept and visual identity to a fully functional digital product—constantly learning, experimenting and building through independent projects and collaborations.',
    ctaWork: 'Explore my work',
    internshipEyebrow: '02 / Industry Internship',
    internshipLead: 'Dextero Business',
    internshipAccent: 'Solution Pvt. Ltd.',
    techHeading: 'Technologies & Stack Used',
    journeyEyebrow: '03 / Education & Experience',
    journeyLead: 'Chronological',
    journeyAccent: 'timeline.',
    journeyCaption: '2024 → 2027',
    positioningEyebrow: '04 / Perspective',
    positioningQuote:
      '“I’m Bhavik Sapat, a Creative Developer and Designer who enjoys exploring the intersection of design and technology. From crafting visual identities to developing functional web and desktop applications, I believe in understanding the problem, designing with purpose and building things that make an impact.”',
  },
  es: {
    eyebrow: 'Sobre mí',
    hi: 'Hola, soy',
    intro: `Soy ${BRAND_PROFILE.fullName}, Desarrollador Creativo y Diseñador en la ${BRAND_PROFILE.location.es}, enfocado en crear experiencias digitales que combinan diseño cuidado y tecnología funcional.`,
    ctaContact: 'Colaboremos',
    storyEyebrow: '01 / Trayectoria',
    storyLead: 'De la curiosidad,',
    storyAccent: 'a productos reales.',
    storyBody1:
      'Mi camino en la tecnología comenzó tras terminar 10º curso, cuando empecé a programar en mi tiempo libre. Durante mi Diploma en Ingeniería Informática en VES Polytechnic, quise ir más allá de la teoría del aula, explorando herramientas y creando proyectos independientes.',
    storyBody2:
      'Hoy trabajo entre desarrollo web, aplicaciones de escritorio, diseño UI/UX y diseño gráfico, creando productos digitales fiables y colaboraciones junto a BITBUSTERS.',
    storyBody3:
      'Disfruto llevando una idea desde su concepto e identidad visual hasta un producto digital funcional, aprendiendo y refinando de manera continua.',
    ctaWork: 'Explorar proyectos',
    internshipEyebrow: '02 / Prácticas Profesionales',
    internshipLead: 'Dextero Business',
    internshipAccent: 'Solution Pvt. Ltd.',
    techHeading: 'Tecnologías Utilizadas',
    journeyEyebrow: '03 / Formación y Experiencia',
    journeyLead: 'Línea',
    journeyAccent: 'temporal.',
    journeyCaption: '2024 → 2027',
    positioningEyebrow: '04 / Perspectiva',
    positioningQuote:
      '“Soy Bhavik Sapat, Desarrollador Creativo y Diseñador apasionado por la intersección entre diseño y tecnología. Desde identidades visuales hasta aplicaciones web y de escritorio funcionales, creo en entender el problema, diseñar con propósito y construir soluciones con impacto.”',
  },
};

export const AboutPage: React.FC<AboutPageProps> = ({ lang, onNavigate }) => {
  const a = ABOUT_COPY[lang];
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const [fillProgress, setFillProgress] = useState(0);
  const [activeYear, setActiveYear] = useState(TIMELINE_ITEMS[0].year);

  useEffect(() => {
    const onScroll = () => {
      const el = timelineRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewMid = window.innerHeight * 0.45;
      const total = Math.max(1, rect.height);
      const progress = Math.max(0, Math.min(1, (viewMid - rect.top) / total));
      setFillProgress(progress);

      const items = el.querySelectorAll<HTMLElement>('.journey-item');
      let latestYear = TIMELINE_ITEMS[0].year;
      items.forEach((item, idx) => {
        if (item.getBoundingClientRect().top <= viewMid) {
          latestYear = TIMELINE_ITEMS[idx]?.year || latestYear;
        }
      });
      setActiveYear(latestYear);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="about-page">
      <div className="case-glow" aria-hidden="true" />

      <section className="about-intro section-pad">
        <p className="eyebrow">{a.eyebrow}</p>
        <div className="about-intro-row">
          <h1>
            {a.hi} <br />
            <em>{BRAND_PROFILE.fullName}.</em>
          </h1>
          <div className="about-intro-copy">
            <p>{a.intro}</p>
            <div className="flex flex-wrap gap-3 mt-7">
              <a
                href="/contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/contact');
                }}
                className="button button-blue"
                style={{ marginTop: 0 }}
              >
                <RollText text={a.ctaContact} />
              </a>
              <a
                href={BRAND_PROFILE.organizationUrl}
                target="_blank"
                rel="noreferrer"
                className="button"
                style={{ marginTop: 0 }}
              >
                <RollText text={BRAND_PROFILE.organization} />
                <ArrowUpRight className="arrow-icon" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="about section-pad">
        <p className="eyebrow">{a.storyEyebrow}</p>
        <div className="about-story">
          <h2>
            {a.storyLead} <br />
            <em>{a.storyAccent}</em>
          </h2>
          <p className="sand-motto-quote">“{BRAND_PROFILE.motto[lang]}”</p>
          <p>{a.storyBody1}</p>
          <p>{a.storyBody2}</p>
          <p>{a.storyBody3}</p>
          <a
            href="/work"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/work');
            }}
            className="button"
          >
            <RollText text={a.ctaWork} />
          </a>
        </div>
      </section>

      <section id="internship" className="about section-pad">
        <p className="eyebrow">{a.internshipEyebrow}</p>
        <div className="about-story">
          <div className="mb-5">
            <a
              href={INTERNSHIP_DETAILS.companyUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-3 hover:opacity-85 transition-opacity"
              aria-label={`${INTERNSHIP_DETAILS.company} (${lang === 'es' ? 'visitar sitio web' : 'visit website'})`}
            >
              <ClientLogoSvg id="dextero" name="Dextero Business Solution Pvt. Ltd." variant="compact" />
            </a>
          </div>
          <h2>
            <a
              href={INTERNSHIP_DETAILS.companyUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#17c1fe] transition-colors"
            >
              {a.internshipLead} <br />
              <em>{a.internshipAccent}</em>
            </a>
          </h2>
          <p className="text-[#17c1fe] text-base mt-4 font-medium">
            {INTERNSHIP_DETAILS.position[lang]} · {INTERNSHIP_DETAILS.duration[lang]}
          </p>
          <p>{INTERNSHIP_DETAILS.summary[lang]}</p>

          <div className="mt-6">
            <a
              href={INTERNSHIP_DETAILS.companyUrl}
              target="_blank"
              rel="noreferrer"
              className="button button-blue"
              style={{ marginTop: 0 }}
            >
              <RollText text={lang === 'es' ? 'Visitar dextero.in' : 'Visit dextero.in'} />
              <ArrowUpRight className="arrow-icon" />
            </a>
          </div>

          <p className="eyebrow mt-8">{a.techHeading}</p>
          <ul className="collab-tech-list mt-4">
            {INTERNSHIP_DETAILS.technologies.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="about-journey section-pad">
        <div className="journey-heading">
          <p className="eyebrow">{a.journeyEyebrow}</p>
          <h2>
            {a.journeyLead} <br />
            <em>{a.journeyAccent}</em>
          </h2>
          <div className="journey-year">
            <span>{activeYear}</span>
            <span className="journey-year-caption">{a.journeyCaption}</span>
          </div>
        </div>

        <div ref={timelineRef} className="journey-timeline">
          <div className="journey-rail" aria-hidden="true">
            <div
              className="journey-fill"
              style={{ transform: `scaleY(${fillProgress})` }}
            />
          </div>

          <ul className="journey-list">
            {TIMELINE_ITEMS.map((item, idx) => {
              const threshold = idx / Math.max(1, TIMELINE_ITEMS.length - 1);
              const isReached = fillProgress >= threshold * 0.85;
              return (
                <li
                  key={`${item.year}-${item.title.en}`}
                  className={`journey-item ${isReached ? 'is-reached' : ''} ${
                    item.current ? 'is-current' : ''
                  } ${item.highlight ? 'journey-item-highlight' : ''}`}
                >
                  <span className="journey-dot" aria-hidden="true" />
                  <div className="journey-meta">
                    <span className="journey-date">{item.date[lang]}</span>
                    <span>{item.category[lang]}</span>
                    {'companyUrl' in item && item.companyUrl ? (
                      <a
                        href={item.companyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#17c1fe] hover:underline inline-flex items-center gap-1"
                      >
                        {item.location[lang]}
                        <ArrowUpRight className="arrow-icon" />
                      </a>
                    ) : (
                      <span>{item.location[lang]}</span>
                    )}
                  </div>
                  <h3>{item.title[lang]}</h3>
                  <p className="journey-role">{item.role[lang]}</p>
                  <p className="journey-description">{item.description[lang]}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="about section-pad">
        <p className="eyebrow">{a.positioningEyebrow}</p>
        <div className="about-story">
          <p className="!text-[#f5f5f2] !text-2xl !leading-relaxed !mt-0 max-w-3xl">
            {a.positioningQuote}
          </p>
        </div>
      </section>
    </div>
  );
};
