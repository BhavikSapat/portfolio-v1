import React, { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { BRAND_PROFILE, type Language } from './data/portfolioData';
import { toggleLanguageCode } from './utils/portfolioLogic';
import { Header } from './components/Header';
import { SideRails } from './components/SideRails';
import { Footer } from './components/Footer';
import { CookieNotice } from './components/CookieNotice';
import { PageTransition } from './components/PageTransition';
import { HomePage } from './pages/HomePage';
import { WorkPage } from './pages/WorkPage';
import { CaseStudyPage } from './pages/CaseStudyPage';
import { AboutPage } from './pages/AboutPage';
import { ApproachPage } from './pages/ApproachPage';
import { ContactPage } from './pages/ContactPage';
import { LegalPage } from './pages/LegalPage';
import { AdminPage } from './pages/AdminPage';

export default function App() {
  const [path, setPath] = useState<string>(() => window.location.pathname || '/');
  const [lang, setLang] = useState<Language>('en');
  // Do not open cookies card automatically at starting
  const [cookiesOpen, setCookiesOpen] = useState<boolean>(false);
  const [transitionPhase, setTransitionPhase] = useState<'idle' | 'covering' | 'revealing'>('idle');
  const lenisRef = useRef<Lenis | null>(null);
  const transitionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    const base =
      lang === 'es'
        ? `${BRAND_PROFILE.fullName} — Desarrollador Creativo | Diseñador y Desarrollador`
        : `${BRAND_PROFILE.fullName} — Creative Developer | Designer & Developer`;
    if (path === '/work') {
      document.title = `${BRAND_PROFILE.fullName} | ${lang === 'es' ? 'Proyectos' : 'Work'}`;
    } else if (path === '/about') {
      document.title = `${BRAND_PROFILE.fullName} | ${lang === 'es' ? 'Sobre mí' : 'About'}`;
    } else if (path === '/approach') {
      document.title = `${BRAND_PROFILE.fullName} | ${lang === 'es' ? 'Enfoque' : 'Approach'}`;
    } else if (path === '/contact') {
      document.title = `${BRAND_PROFILE.fullName} | ${lang === 'es' ? 'Contacto' : 'Contact'}`;
    } else if (path === '/legal') {
      document.title = `${BRAND_PROFILE.fullName} | ${lang === 'es' ? 'Aviso legal y Privacidad' : 'Legal & Privacy'}`;
    } else if (path === '/secretehai') {
      document.title = `${BRAND_PROFILE.fullName} | Admin Console`;
    } else {
      document.title = base;
    }
  }, [path, lang]);

  const navigate = useCallback((nextRaw: string) => {
    const [nextPath, hash] = nextRaw.split('#');
    const cleanPath = nextPath || '/';
    const currentClean = window.location.pathname || '/';

    if (cleanPath === currentClean) {
      if (hash) {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      window.history.pushState({}, '', nextRaw);
      setPath(cleanPath);
      window.scrollTo(0, 0);
      return;
    }

    if (transitionTimerRef.current) {
      window.clearTimeout(transitionTimerRef.current);
    }

    setTransitionPhase('covering');
    transitionTimerRef.current = window.setTimeout(() => {
      window.history.pushState({}, '', nextRaw);
      setPath(cleanPath);
      window.scrollTo(0, 0);
      setTransitionPhase('revealing');

      if (hash) {
        window.setTimeout(() => {
          document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      }

      transitionTimerRef.current = window.setTimeout(() => {
        setTransitionPhase('idle');
      }, 740);
    }, 720);
  }, []);

  const handleToggleLang = useCallback(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setLang((prev) => toggleLanguageCode(prev));
      return;
    }

    if (transitionTimerRef.current) {
      window.clearTimeout(transitionTimerRef.current);
    }

    setTransitionPhase('covering');
    transitionTimerRef.current = window.setTimeout(() => {
      setLang((prev) => toggleLanguageCode(prev));
      setTransitionPhase('revealing');

      transitionTimerRef.current = window.setTimeout(() => {
        setTransitionPhase('idle');
      }, 740);
    }, 720);
  }, []);

  const renderPage = () => {
    if (path === '/work') return <WorkPage lang={lang} onNavigate={navigate} />;
    if (path.startsWith('/work/')) {
      const slug = path.replace('/work/', '').replace(/\/$/, '');
      return <CaseStudyPage slug={slug} lang={lang} onNavigate={navigate} />;
    }
    if (path === '/about') return <AboutPage lang={lang} onNavigate={navigate} />;
    if (path === '/approach') return <ApproachPage lang={lang} onNavigate={navigate} />;
    if (path === '/contact') return <ContactPage lang={lang} onNavigate={navigate} />;
    if (path === '/legal') {
      const initialTab = window.location.hash === '#privacy' ? 'privacy' : 'legal';
      return <LegalPage lang={lang} initialTab={initialTab} />;
    }
    if (path === '/secretehai') {
      return <AdminPage lang={lang} onNavigate={navigate} />;
    }
    return <HomePage lang={lang} onNavigate={navigate} />;
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        {lang === 'es' ? 'Saltar al contenido' : 'Skip to content'}
      </a>

      <div className="site-shell">
        <div className="site-grid" aria-hidden="true">
          {Array.from({ length: 13 }).map((_, idx) => (
            <i key={idx} />
          ))}
        </div>

        <Header
          currentPath={path}
          lang={lang}
          onToggleLang={handleToggleLang}
          onNavigate={navigate}
        />

        <SideRails lang={lang} onToggleLang={handleToggleLang} />

        <main id="main-content">{renderPage()}</main>

        <Footer
          lang={lang}
          onNavigate={navigate}
        />
      </div>

      <CookieNotice
        lang={lang}
        open={cookiesOpen}
        onClose={() => setCookiesOpen(false)}
        onNavigate={navigate}
      />

      <PageTransition phase={transitionPhase} />
    </>
  );
}
