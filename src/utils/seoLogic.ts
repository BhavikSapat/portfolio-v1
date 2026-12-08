import { BRAND_PROFILE, type Language } from "../data/portfolioData";

export interface RouteSeoMetadata {
  title: string;
  description: string;
  robots: "index, follow" | "noindex, nofollow";
  canonicalUrl: string;
}

const CASE_STUDY_META: Record<
  string,
  { title: string; en: string; es: string }
> = {
  bitbusters: {
    title: "BITBUSTERS",
    en: "Case study of BITBUSTERS — independent web development studio & visual identity built by Bhavik Sapat.",
    es: "Caso de estudio de BITBUSTERS — estudio independiente de desarrollo web e identidad visual creado por Bhavik Sapat.",
  },
  "gt-autos": {
    title: "GT AUTOS",
    en: "Case study of GT AUTOS — centralized car showroom web and Electron desktop management system.",
    es: "Caso de estudio de GT AUTOS — sistema web y aplicación de escritorio Electron para concesionario de autos.",
  },
  "dnyanai-website": {
    title: "DNYANAI WEBSITE",
    en: "Case study of DNYANAI Website — accessible web platform and brand assets for a computer education institute.",
    es: "Caso de estudio de DNYANAI Website — plataforma web accesible e identidad visual para instituto educativo.",
  },
  "nst-website": {
    title: "NST WEBSITE",
    en: "Case study of NST Website — modern coaching institute portal for courses, admissions, and student stories.",
    es: "Caso de estudio de NST Website — portal moderno para academia con cursos, admisiones y testimonios.",
  },
  "pracx-music-artwork": {
    title: "PRACX | Music Artwork",
    en: "Case study of PRACX — music cover artworks and promotional graphic posters designed by Bhavik Sapat.",
    es: "Caso de estudio de PRACX — portadas musicales y pósters promocionales diseñados por Bhavik Sapat.",
  },
  "brand-identity-collection": {
    title: "Logo & Brand Identity Collection",
    en: "Selected logo marks and visual identity systems crafted for BITBUSTERS, DNYANAI, and MOSAIC.",
    es: "Colección de logotipos e identidades visuales diseñadas para BITBUSTERS, DNYANAI y MOSAIC.",
  },
};

export function getRouteSeoMetadata(
  path: string,
  lang: Language,
  origin = "https://portfolio-bhavik01.netlify.app",
): RouteSeoMetadata {
  const cleanPath = path === "/" ? "/" : path.replace(/\/+$/, "");
  const canonicalUrl = `${origin}${cleanPath}`;
  const name = BRAND_PROFILE.fullName;

  if (cleanPath === "/secretehai") {
    return {
      title: `${name} | Admin Console`,
      description: "Private comment moderation console.",
      robots: "noindex, nofollow",
      canonicalUrl,
    };
  }

  if (cleanPath === "/work") {
    return {
      title: `${name} | ${lang === "es" ? "Proyectos" : "Work"}`,
      description:
        lang === "es"
          ? "Explora proyectos web, aplicaciones Electron y diseños de identidad visual desarrollados por Bhavik Sapat."
          : "Explore selected web apps, Electron desktop software, and visual identity projects by Bhavik Sapat.",
      robots: "index, follow",
      canonicalUrl,
    };
  }

  if (cleanPath.startsWith("/work/")) {
    const slug = cleanPath.replace("/work/", "");
    const study = CASE_STUDY_META[slug];
    if (study) {
      return {
        title: `${study.title} — ${name}`,
        description: lang === "es" ? study.es : study.en,
        robots: "index, follow",
        canonicalUrl,
      };
    }
  }

  if (cleanPath === "/about") {
    return {
      title: `${name} | ${lang === "es" ? "Sobre mí" : "About"}`,
      description:
        lang === "es"
          ? "Conoce la trayectoria de Bhavik Sapat en desarrollo web, Electron, diseño UI/UX y BITBUSTERS."
          : "Learn about Bhavik Sapat — Creative Developer & Designer building web apps, desktop tools, and BITBUSTERS.",
      robots: "index, follow",
      canonicalUrl,
    };
  }

  if (cleanPath === "/approach") {
    return {
      title: `${name} | ${lang === "es" ? "Enfoque" : "Approach"}`,
      description:
        lang === "es"
          ? "Descubre cómo Bhavik Sapat combina diseño UI/UX, desarrollo React/TypeScript y dirección creativa."
          : "Discover how Bhavik Sapat combines UI/UX design, React & TypeScript engineering, and creative direction.",
      robots: "index, follow",
      canonicalUrl,
    };
  }

  if (cleanPath === "/contact") {
    return {
      title: `${name} | ${lang === "es" ? "Contacto" : "Contact"}`,
      description:
        lang === "es"
          ? "Inicia un proyecto o colaboración en desarrollo web, UI/UX o software de escritorio con Bhavik Sapat."
          : "Start a web development, Electron desktop app, or UI/UX design project with Bhavik Sapat.",
      robots: "index, follow",
      canonicalUrl,
    };
  }

  if (cleanPath === "/legal") {
    return {
      title: `${name} | ${lang === "es" ? "Aviso legal y Privacidad" : "Legal & Privacy"}`,
      description:
        lang === "es"
          ? "Aviso legal y política de privacidad del portafolio de Bhavik Sapat."
          : "Legal notice and privacy information for the Bhavik Sapat portfolio.",
      robots: "index, follow",
      canonicalUrl,
    };
  }

  return {
    title:
      lang === "es"
        ? `${name} — Desarrollador Creativo y Diseñador`
        : `${name} — Creative Developer & Designer`,
    description:
      lang === "es"
        ? "Explora el portafolio de Bhavik Sapat — Desarrollador Creativo creando aplicaciones web, herramientas y diseño visual."
        : "Explore the portfolio of Bhavik Sapat — Creative Developer & Designer crafting interactive web apps, desktop tools, and visual identities.",
    robots: "index, follow",
    canonicalUrl,
  };
}

function upsertMeta(
  attr: "name" | "property",
  key: string,
  content: string,
): void {
  let el = document.head.querySelector<HTMLMetaElement>(
    `meta[${attr}="${key}"]`,
  );
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

export function applyRouteSeo(path: string, lang: Language): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const meta = getRouteSeoMetadata(path, lang, window.location.origin);

  document.title = meta.title;
  upsertCanonical(meta.canonicalUrl);
  upsertMeta("name", "description", meta.description);
  upsertMeta("name", "robots", meta.robots);
  upsertMeta("property", "og:title", meta.title);
  upsertMeta("property", "og:description", meta.description);
  upsertMeta("property", "og:url", meta.canonicalUrl);
  upsertMeta("name", "twitter:title", meta.title);
  upsertMeta("name", "twitter:description", meta.description);
}
