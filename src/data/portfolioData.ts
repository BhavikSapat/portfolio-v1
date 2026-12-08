import type { Language, ProjectItem } from "../utils/portfolioLogic";

import bitbustersImg from "../assets/images/bitbusters_studio_display_1796580786767.jpg";
import gtAutosImg from "../assets/images/gt_autos_desktop_app_1796580787058.jpg";
import medifindImg from "../assets/images/medifind_pharma_ui_1796580786908.jpg";
import nstImg from "../assets/images/nst_institute_web_1796580787200.jpg";
import dnyanaiWebImg from "../assets/images/dnyanai_institute_web_1796580844050.jpg";
import pracxImg from "../assets/images/pracx_music_artwork_1796580844475.jpg";
import dnyanaiPromoImg from "../assets/images/dnyanai_promo_posters_1796580844862.jpg";
import brandIdentityImg from "../assets/images/brand_identity_logos_1796580844920.jpg";

export type { Language };

export const BRAND_PROFILE = {
  fullName: "Bhavik Sapat",
  firstName: "Bhavik",
  lastName: "Sapat",
  signature: "BHAVIK SAPAT",
  roleTitle: {
    en: "Creative Developer | Designer & Developer",
    es: "Desarrollador Creativo | Diseñador y Desarrollador",
  },
  email: "sapatbavik101@gmail.com",
  location: {
    en: "Earth",
    es: "Tierra",
  },
  motto: {
    en: "I just trick a piece of purified sand into doing my work.",
    es: "Solo convenzo a un trozo de arena purificada para que haga mi trabajo.",
  },
  organization: "BITBUSTERS",
  organizationUrl: "https://bitbusters.netlify.app/",
  organizationInstagramHandle: "bitbusters01",
  organizationInstagramUrl: "https://www.instagram.com/bitbusters01/",
  instagramHandle: "bhavik.sapat",
  instagramUrl: "https://www.instagram.com/bhavik.sapat/",
  githubHandle: "BhavikSapat",
  githubUrl: "https://github.com/BhavikSapat",
  linkedinHandle: "BhavikSapat",
  linkedinUrl: "https://www.linkedin.com/in/BhavikSapat/",
};

export const INTERNSHIP_DETAILS = {
  company: "Dextero Business Solution Pvt. Ltd.",
  companyUrl: "https://dextero.in/",
  position: {
    en: "Web Development Intern",
    es: "Prácticas de Desarrollo Web",
  },
  duration: {
    en: "3 Months · June – August 2026",
    es: "3 Meses · Junio – Agosto 2026",
  },
  summary: {
    en: "Worked with modern frontend architectures and desktop tooling, contributing directly to live team deliverables and real-world engineering workflows.",
    es: "Trabajé con arquitecturas frontend modernas y herramientas de escritorio, contribuyendo directamente a proyectos reales en equipo.",
  },
  technologies: [
    "React.js",
    "Next.js",
    "TypeScript",
    "Tailwind CSS",
    "Redux Toolkit",
    "React Hook Form",
    "Zod",
    "TanStack Table",
    "Shadcn UI",
    "Electron",
  ],
};

export const COPY = {
  en: {
    nav: {
      work: "Work",
      about: "About",
      approach: "Approach",
      contact: "Contact",
      cta: "Start a project",
    },
    hero: {
      line1: "I'm",
      line2Prefix: "",
      line2Accent: "Bhavik Sapat.",
      subtitle:
        "Creative Developer & Designer — I turn ideas into thoughtful interfaces, visual identities, and functional digital products.",
      cta: "Start a project",
      orbitHint:
        "Rotate the 3D emblem: drag or use the arrow keys. Press Enter to reset.",
      chapters: [
        {
          lead: "01 /",
          accent: "Analyze.",
          body: "Understand the problem, user workflows and technical constraints before sketching a single screen.",
        },
        {
          lead: "02 /",
          accent: "Design.",
          body: "Craft a purposeful visual direction—balancing typography, layout hierarchy and expressive motion.",
        },
        {
          lead: "03 /",
          accent: "Build.",
          body: "Engineer reliable web apps and desktop software with React, Next.js, TypeScript and Electron.",
        },
        {
          lead: "04 /",
          accent: "Repeat.",
          body: "Test, refine and evolve across independent builds, visual identities and real-world collaborations.",
        },
      ],
    },
    selectedWork: {
      titleLead: "Selected",
      titleAccent: "work",
      counter: "Development & Visual Design / 01 to 08",
      cta: "View all work",
      viewLabel: "View",
    },
    behind: {
      eyebrow: "02 / Behind Bhavik Sapat",
      titleLead: "Concept to",
      titleAccent: "functional product.",
      body: "I started exploring code in my free time right after 10th standard. While pursuing my Diploma in Computer Engineering at VES Polytechnic, I pushed beyond textbook exercises—shipping live web platforms, Electron desktop tools, brand identities and graphic campaigns while building BITBUSTERS.",
      cta: "More about me",
    },
    approach: {
      eyebrow: "03 / Capabilities & Approach",
      titleLead: "What I do.",
      titleAccent: "How I work.",
      intro:
        "Three complementary pillars—combining thoughtful UI/UX and graphic direction with modern web and desktop software engineering.",
      cta: "Explore my approach",
      tabs: [
        {
          num: "01",
          id: "ui-ux-visual",
          lead: "UI/UX & Visual",
          accent: "design",
          description:
            "Designing intuitive, accessible interfaces in Figma, Canva and Lightroom—focused on wireframing, visual hierarchy, layout clarity and responsive user journeys.",
          projectSlug: "nst-website",
        },
        {
          num: "02",
          id: "web-software",
          lead: "Web & Software",
          accent: "development",
          description:
            "Building production websites, full-stack team apps and Electron desktop software with React.js, Next.js, TypeScript, Tailwind CSS, Redux Toolkit, Zod and Shadcn UI.",
          projectSlug: "bitbusters",
        },
        {
          num: "03",
          id: "creative-branding",
          lead: "Creative Direction",
          accent: "& branding",
          description:
            "Crafting recognizable logos, brand identities, promotional flyers and music cover artworks that give organizations and creators a distinct visual voice.",
          projectSlug: "brand-identity-collection",
        },
      ],
    },
    collaborations: {
      eyebrow: "04 / Selected Collaborations & Projects",
      titleLead: "Built through",
      titleAccent: "collaboration.",
      description:
        "A collection of projects, creative partnerships and development experiences that reflect how I approach ideas, collaborate with others and bring concepts to life.",
      internshipLabel: "Internship Experience",
      cta: "Browse all projects",
      items: [
        {
          id: "bitbusters",
          name: "BITBUSTERS",
          kind: "Web Collective",
          role: "Lead Developer",
          summary:
            "Built together to craft reliable and user-friendly web products combining practical engineering with clean design.",
          projectSlug: "bitbusters",
        },
        {
          id: "dnyanai",
          name: "DNYANAI",
          kind: "Design & Development",
          role: "Web & Graphic Designer",
          summary:
            "Developed the institute website alongside promotional course flyers and visual branding assets.",
          projectSlug: "dnyanai-website",
        },
        {
          id: "nst",
          name: "NST",
          kind: "Website Project",
          role: "Web Developer",
          summary:
            "Built a clean, accessible coaching institute portal covering courses, admissions, students and testimonials.",
          projectSlug: "nst-website",
        },
        {
          id: "pracx",
          name: "PRACX",
          kind: "Creative Collaboration",
          role: "Graphic & Cover Designer",
          summary:
            "Created three song cover artworks and promotional posters in personal creative collaboration with a friend.",
          projectSlug: "pracx-music-artwork",
        },
        {
          id: "mosaic",
          name: "MOSAIC",
          kind: "Brand Identity Project",
          role: "Logo & Identity Designer",
          summary:
            "Developed a geometric brand mark and visual identity system balancing simplicity and recognition.",
          projectSlug: "brand-identity-collection",
        },
      ],
    },
    footer: {
      titleLead: "Have an idea?",
      titleAccent: "Let's build it.",
      description:
        "Open to interesting projects, creative collaborations, development opportunities and conversations around technology and design.",
      copyright: "© 2026 Bhavik Sapat",
      thanks: "Thanks to invest",
    },
    cookies: {
      titleLead: "Your",
      titleAccent: "cookies.",
      body: "Essential local preferences store your language selection and privacy choice. No advertising or third-party tracking cookies are used.",
      reject: "Reject all",
      accept: "Accept all",
      customize: "Customise",
      save: "Save preferences",
      policy: "Privacy policy",
      saved: "Choice saved for 180 days",
      essentialTitle: "Essential preferences",
      essentialState: "Always active",
      essentialDesc:
        "Stores your selected language (EN / ES) and cookie consent choice.",
      analyticsTitle: "Analytics & performance",
      analyticsDesc:
        "Measures anonymised page visits to improve portfolio loading performance.",
    },
  },
  es: {
    nav: {
      work: "Proyectos",
      about: "Sobre mí",
      approach: "Enfoque",
      contact: "Contacto",
      cta: "Iniciar proyecto",
    },
    hero: {
      line1: "Soy",
      line2Prefix: "",
      line2Accent: "Bhavik Sapat.",
      subtitle:
        "Desarrollador Creativo y Diseñador — transformo ideas en interfaces intuitivas, identidades visuales y productos digitales funcionales.",
      cta: "Iniciar proyecto",
      orbitHint:
        "Rota el emblema 3D: arrastra o usa las flechas. Pulsa Enter para reiniciar.",
      chapters: [
        {
          lead: "01 /",
          accent: "Analiza.",
          body: "Comprender el problema, los requisitos reales y al usuario antes de bocetar la primera pantalla.",
        },
        {
          lead: "02 /",
          accent: "Diseña.",
          body: "Definir una dirección visual cuidada equilibrando tipografía, jerarquía e interacción sutil.",
        },
        {
          lead: "03 /",
          accent: "Construye.",
          body: "Desarrollar aplicaciones web y software de escritorio fiables con React, Next.js, TypeScript y Electron.",
        },
        {
          lead: "04 /",
          accent: "Repite.",
          body: "Probar, refinar y evolucionar en cada proyecto independiente, identidad visual y colaboración.",
        },
      ],
    },
    selectedWork: {
      titleLead: "Trabajo",
      titleAccent: "selecto",
      counter: "Desarrollo y Diseño Visual / 01 a 08",
      cta: "Ver todo el trabajo",
      viewLabel: "Ver",
    },
    behind: {
      eyebrow: "02 / Detrás de Bhavik Sapat",
      titleLead: "Del concepto al",
      titleAccent: "producto funcional.",
      body: "Empecé a programar por mi cuenta tras finalizar 10º curso. Durante mi Diploma en Ingeniería Informática en VES Polytechnic, fui más allá del aula creando plataformas web reales, aplicaciones de escritorio Electron, diseño gráfico y construyendo BITBUSTERS.",
      cta: "Más sobre mí",
    },
    approach: {
      eyebrow: "03 / Capacidades y Enfoque",
      titleLead: "Qué hago.",
      titleAccent: "Cómo trabajo.",
      intro:
        "Tres pilares complementarios que unen diseño UI/UX y dirección visual con desarrollo web y aplicaciones de escritorio modernas.",
      cta: "Explorar mi enfoque",
      tabs: [
        {
          num: "01",
          id: "ui-ux-visual",
          lead: "Diseño UI/UX",
          accent: "y Visual",
          description:
            "Interfaces intuitivas y accesibles en Figma, Canva y Lightroom — enfocadas en wireframing, jerarquía visual y diseño responsivo.",
          projectSlug: "nst-website",
        },
        {
          num: "02",
          id: "web-software",
          lead: "Desarrollo Web",
          accent: "y Software",
          description:
            "Sitios web, aplicaciones en equipo y software de escritorio Electron con React.js, Next.js, TypeScript, Tailwind CSS, Redux Toolkit, Zod y Shadcn UI.",
          projectSlug: "bitbusters",
        },
        {
          num: "03",
          id: "creative-branding",
          lead: "Dirección Creativa",
          accent: "y Branding",
          description:
            "Logotipos, identidades de marca, cartelería promocional y portadas musicales que comunican con claridad y carácter propio.",
          projectSlug: "brand-identity-collection",
        },
      ],
    },
    collaborations: {
      eyebrow: "04 / Colaboraciones y Proyectos Seleccionados",
      titleLead: "Construido en",
      titleAccent: "colaboración.",
      description:
        "Una selección de proyectos, alianzas creativas y experiencia práctica que reflejan cómo abordo las ideas, colaboro con otros y doy vida a cada concepto.",
      internshipLabel: "Experiencia de Prácticas",
      cta: "Ver todos los proyectos",
      items: [
        {
          id: "bitbusters",
          name: "BITBUSTERS",
          kind: "Colectivo Web",
          role: "Desarrollador Principal",
          summary:
            "Impulsado en equipo para desarrollar productos digitales escalables y funcionales combinando diseño y desarrollo.",
          projectSlug: "bitbusters",
        },
        {
          id: "dnyanai",
          name: "DNYANAI",
          kind: "Diseño y Desarrollo",
          role: "Desarrollador Web y Diseñador Gráfico",
          summary:
            "Desarrollo del sitio web del instituto junto con pósters promocionales y material gráfico para cursos.",
          projectSlug: "dnyanai-website",
        },
        {
          id: "nst",
          name: "NST",
          kind: "Proyecto Web",
          role: "Desarrollador Web",
          summary:
            "Portal moderno para academia educativa con información de admisiones, cursos, testimonios y alumnado.",
          projectSlug: "nst-website",
        },
        {
          id: "pracx",
          name: "PRACX",
          kind: "Colaboración Creativa",
          role: "Diseñador Gráfico",
          summary:
            "Creación de tres portadas musicales y pósters promocionales en colaboración creativa con un amigo.",
          projectSlug: "pracx-music-artwork",
        },
        {
          id: "mosaic",
          name: "MOSAIC",
          kind: "Proyecto de Identidad",
          role: "Diseñador de Marca",
          summary:
            "Desarrollo de identidad visual y logotipo explorando simplicidad geométrica y recordación.",
          projectSlug: "brand-identity-collection",
        },
      ],
    },
    footer: {
      titleLead: "¿Tienes una idea?",
      titleAccent: "Construyámosla.",
      description:
        "Abierto a proyectos interesantes, colaboraciones creativas, oportunidades de desarrollo y conversaciones sobre tecnología y diseño.",
      copyright: "© 2026 Bhavik Sapat",
      thanks: "Gracias por invertir",
    },
    cookies: {
      titleLead: "Tus",
      titleAccent: "cookies.",
      body: "Las preferencias locales esenciales guardan tu idioma y tu elección de privacidad. No se utilizan cookies publicitarias ni rastreadores de terceros.",
      reject: "Rechazar todo",
      accept: "Aceptar todo",
      customize: "Personalizar",
      save: "Guardar preferencias",
      policy: "Política de privacidad",
      saved: "Elección guardada por 180 días",
      essentialTitle: "Preferencias esenciales",
      essentialState: "Siempre activo",
      essentialDesc:
        "Guarda el idioma seleccionado (EN / ES) y tu consentimiento.",
      analyticsTitle: "Analítica y rendimiento",
      analyticsDesc:
        "Mide visitas anónimas para mejorar el rendimiento del sitio.",
    },
  },
} as const;

export const DISCIPLINES = [
  "All",
  "Web Development",
  "Desktop Application",
  "UI/UX",
  "Graphic Design",
  "Branding",
];

export const PROJECTS: ProjectItem[] = [
  {
    slug: "bitbusters",
    title: "BITBUSTERS",
    year: "2026",
    collection: "development",
    disciplines: ["Web Development", "Organization", "Branding"],
    featuredHome: true,
    homeRow: "featured-1",
    format: "landscape",
    imageSrc: bitbustersImg,
    imageAlt:
      "BITBUSTERS: independent web development studio & organization showcase",
    client: "BITBUSTERS Organization",
    liveUrl: "https://bitbusters.netlify.app/",
    roleEn: "Lead Developer",
    roleEs: "Desarrollador Principal",
    tools: ["React.js", "TypeScript", "Tailwind CSS", "Figma", "Netlify"],
    summaryEn:
      "Independent web development collective led by Bhavik Sapat and peers, building scalable, reliable, and user-friendly digital products.",
    summaryEs:
      "Colectivo independiente de desarrollo web impulsado por Bhavik Sapat para crear productos digitales escalables y fiables.",
    storyEn:
      "BITBUSTERS brings together creative thinking and disciplined software engineering. As Lead Developer, I helped shape the visual identity, component standards, and collaborative web delivery pipeline to ship clean, accessible digital products.",
    storyEs:
      "BITBUSTERS une pensamiento creativo e ingeniería de software disciplinada. Como Desarrollador Principal, ayudé a dar forma a la identidad visual, los estándares de componentes y el flujo colaborativo para lanzar productos web limpios y accesibles.",
    palette: [
      { hex: "#000000", name: "Obsidian Void" },
      { hex: "#17C1FE", name: "Electric Cyan" },
      { hex: "#0C477F", name: "Cobalt Depth" },
      { hex: "#F5F5F2", name: "Studio Chalk" },
    ],
  },
  {
    slug: "gt-autos",
    title: "GT AUTOS",
    year: "2026",
    collection: "development",
    disciplines: [
      "Web Development",
      "Desktop Application",
      "Full-Stack Team Project",
    ],
    featuredHome: true,
    homeRow: "pair-1",
    format: "landscape",
    imageSrc: gtAutosImg,
    imageAlt:
      "GT AUTOS: centralized car showroom web and desktop management system",
    client: "GT AUTOS Team Project",
    liveUrl: "https://gtautos.netlify.app/",
    roleEn: "Frontend & Desktop Application Developer (Team)",
    roleEs: "Desarrollador Frontend y de Escritorio (Equipo)",
    tools: [
      "React.js",
      "Electron",
      "TypeScript",
      "Tailwind CSS",
      "Role-Based Auth",
    ],
    summaryEn:
      "Centralized car showroom management system featuring role-based authentication, inventory workflows, and synchronized web and desktop app experiences.",
    summaryEs:
      "Sistema centralizado de gestión para concesionarios con autenticación por roles y experiencia unificada en web y aplicación de escritorio.",
    storyEn:
      "Built as a collaborative full-stack team project, GT AUTOS streamlines dealership operations across sales, vehicles, and administration. My contribution focused on the frontend UI architecture and packaging the experience as a native-feeling Electron desktop application.",
    storyEs:
      "Desarrollado como proyecto full-stack en equipo, GT AUTOS optimiza la operativa del concesionario. Mi contribución se centró en la arquitectura frontend y el desarrollo de la aplicación de escritorio.",
    palette: [
      { hex: "#080C12", name: "Showroom Black" },
      { hex: "#17C1FE", name: "HUD Cyan" },
      { hex: "#1E293B", name: "Chassis Slate" },
      { hex: "#F1F5F9", name: "Gauge White" },
    ],
  },
  // {
  //   slug: 'medifind-pharma',
  //   title: 'MEDIFIND PHARMA',
  //   year: '2026',
  //   collection: 'development',
  //   disciplines: ['Web Development', 'Full-Stack Team Project', 'UI Development'],
  //   featuredHome: true,
  //   homeRow: 'pair-1',
  //   format: 'landscape',
  //   imageSrc: medifindImg,
  //   imageAlt: 'MEDIFIND PHARMA: centralized pharmacy management dashboard UI',
  //   client: 'MEDIFIND Team Project',
  //   liveUrl: 'https://medifind-pharma.netlify.app/',
  //   roleEn: 'Frontend & UI Developer (Team)',
  //   roleEs: 'Desarrollador Frontend y UI (Equipo)',
  //   tools: ['React.js', 'TypeScript', 'Tailwind CSS', 'UI Systems', 'Role-Based Auth'],
  //   summaryEn:
  //     'Centralized pharmacy management platform designed to simplify stock tracking, billing, and role-based operations with a structured UI.',
  //   summaryEs:
  //     'Plataforma centralizada de gestión farmacéutica diseñada para simplificar inventario, operaciones y accesos por roles con una interfaz clara.',
  //   storyEn:
  //     'MEDIFIND PHARMA transforms multi-step pharmacy management into a clear, scannable digital interface. Working within the full-stack team, I built responsive frontend modules, structured form flows, and role-based access views.',
  //   storyEs:
  //     'MEDIFIND PHARMA transforma la gestión farmacéutica en una interfaz digital clara y estructurada. Dentro del equipo full-stack desarrollé los módulos frontend, formularios y vistas por roles.',
  //   palette: [
  //     { hex: '#071018', name: 'Clinical Night' },
  //     { hex: '#17C1FE', name: 'Pharma Cyan' },
  //     { hex: '#10B981', name: 'Verified Stock' },
  //     { hex: '#E2E8F0', name: 'Label White' },
  //   ],
  // },

  {
    slug: "dnyanai-website",
    title: "DNYANAI WEBSITE",
    year: "2026",
    collection: "development",
    disciplines: ["Web Development", "Frontend", "UI/UX"],
    featuredHome: true,
    homeRow: "pair-2",
    format: "landscape",
    imageSrc: dnyanaiWebImg,
    imageAlt:
      "DNYANAI WEBSITE: computer education and typing institute web interface",
    client: "DNYANAI Institute",
    liveUrl: "https://dnyanai.netlify.app/",
    roleEn: "Web Developer",
    roleEs: "Desarrollador Web",
    tools: ["HTML5", "CSS3", "JavaScript", "Tailwind CSS", "Figma"],
    summaryEn:
      "Modern web platform for a computer education and typing institute, structured around course discovery, admissions, and accessible institute info.",
    summaryEs:
      "Sitio web moderno para un instituto de educación informática y mecanografía orientado a cursos, admisiones e información institucional.",
    storyEn:
      "DNYANAI needed a trustworthy digital presence that reflects modern digital literacy. I designed and developed a fast, structured website highlighting course tracks, practical certifications, and easy enquiry paths.",
    storyEs:
      "DNYANAI necesitaba una presencia digital moderna que representara la formación informática actual. Diseñé y desarrollé un sitio rápido y claro centrado en cursos y admisiones.",
    palette: [
      { hex: "#090D16", name: "Deep Charcoal" },
      { hex: "#1D4ED8", name: "Institute Blue" },
      { hex: "#17C1FE", name: "Keystroke Cyan" },
      { hex: "#F8FAFC", name: "Clean Slate" },
    ],
  },
  {
    slug: "nst-website",
    title: "NST WEBSITE",
    year: "2026",
    collection: "development",
    disciplines: ["Web Development", "Frontend", "UI/UX"],
    featuredHome: true,
    homeRow: "featured-2",
    format: "landscape",
    imageSrc: nstImg,
    imageAlt:
      "NST WEBSITE: modern coaching institute portal with admissions and courses",
    client: "NST Coaching Institute",
    liveUrl: "https://nst-vasind.netlify.app/",
    roleEn: "Web Developer",
    roleEs: "Desarrollador Web",
    tools: ["React.js", "Tailwind CSS", "Figma", "Responsive UI", "Netlify"],
    summaryEn:
      "Modern coaching institute website presenting courses, admissions details, student highlights, and testimonials through a clean interactive layout.",
    summaryEs:
      "Sitio web moderno para academia formativa con información sobre admisiones, cursos disponibles, estudiantes y testimonios.",
    storyEn:
      "Designed and built to give prospective students and parents immediate clarity on programs, faculty results, and admissions steps—pairing strong visual hierarchy with responsive, accessible web components.",
    storyEs:
      "Diseñado y desarrollado para ofrecer claridad inmediata sobre programas, admisiones y resultados estudiantiles con una experiencia accesible y responsiva.",
    palette: [
      { hex: "#0B0F17", name: "Academy Ink" },
      { hex: "#17C1FE", name: "Accent Cyan" },
      { hex: "#2563EB", name: "Campus Cobalt" },
      { hex: "#F5F5F2", name: "Editorial White" },
    ],
  },
  {
    slug: "pracx-music-artwork",
    title: "PRACX | Music Artwork",
    year: "2026",
    collection: "visual-design",
    disciplines: ["Graphic Design", "Music Artwork", "Poster Design"],
    featuredHome: true,
    homeRow: "pair-2",
    format: "landscape",
    imageSrc: pracxImg,
    imageAlt:
      "PRACX: three song cover artworks and promotional posters arranged on dark concrete",
    client: "PRACX · Creative Collaboration",
    roleEn: "Graphic Designer (Friend Collaboration)",
    roleEs: "Diseñador Gráfico (Colaboración Creativa)",
    tools: ["Figma", "Canva", "Adobe Lightroom", "Visual Composition"],
    summaryEn:
      "Three custom song cover artworks and promotional posters created in personal creative collaboration with music artist PRACX.",
    summaryEs:
      "Tres portadas de canciones y pósters promocionales creados en colaboración creativa personal junto al artista musical PRACX.",
    storyEn:
      "As an unpaid creative collaboration with a friend, I translated PRACX’s musical mood and sonic identity into three distinct cover compositions and accompanying promotional posters—exploring lighting contrast, bold typography, and atmospheric textures.",
    storyEs:
      "Como colaboración creativa personal con un amigo, traduje la identidad sonora de PRACX en tres portadas musicales y pósters promocionales explorando contraste, tipografía y composición atmosférica.",
    palette: [
      { hex: "#06070A", name: "Vinyl Black" },
      { hex: "#17C1FE", name: "Neon Synth" },
      { hex: "#E11D48", name: "Pulse Crimson" },
      { hex: "#E2E8F0", name: "Sleeve Ink" },
    ],
  },
  // {
  //   slug: "dnyanai-promotional",
  //   title: "DNYANAI | Promotional Designs",
  //   year: "2026",
  //   collection: "visual-design",
  //   disciplines: ["Graphic Design", "Marketing Creatives", "Print Design"],
  //   featuredHome: true,
  //   homeRow: "pair-3",
  //   format: "landscape",
  //   imageSrc: dnyanaiPromoImg,
  //   imageAlt: "DNYANAI: promotional course posters and marketing flyers layout",
  //   client: "DNYANAI Institute",
  //   roleEn: "Graphic Designer",
  //   roleEs: "Diseñador Gráfico",
  //   tools: ["Canva", "Figma", "Adobe Lightroom", "Print Layout"],
  //   summaryEn:
  //     "Promotional course posters and print flyers crafted with clear hierarchy and engaging visual composition to spotlight academic programs.",
  //   summaryEs:
  //     "Pósters promocionales de cursos y folletos impresos diseñados con jerarquía clara para destacar la oferta formativa del instituto.",
  //   storyEn:
  //     "Complementing the institute’s website, these marketing creatives communicate batch schedules, typing and computer programs, and key highlights at a glance across both printed handouts and social feeds.",
  //   storyEs:
  //     "Como complemento al sitio web, estas piezas gráficas comunican horarios, programas de formación y convocatorias con claridad visual tanto en formato impreso como digital.",
  //   palette: [
  //     { hex: "#111827", name: "Print Charcoal" },
  //     { hex: "#17C1FE", name: "Highlight Cyan" },
  //     { hex: "#94A3B8", name: "Brochure Silver" },
  //     { hex: "#F5F5F2", name: "Paper Stock" },
  //   ],
  // },
  {
    slug: "brand-identity-collection",
    title: "Logo & Brand Identity Collection",
    year: "2026",
    collection: "visual-design",
    disciplines: ["Branding", "Logo Design", "Visual Identity"],
    featuredHome: true,
    homeRow: "pair-3",
    format: "landscape",
    imageSrc: brandIdentityImg,
    imageAlt:
      "Logo & Brand Identity Collection for BITBUSTERS, DNYANAI, and MOSAIC",
    client: "BITBUSTERS · DNYANAI · MOSAIC",
    roleEn: "Logo Designer & Brand Identity Designer",
    roleEs: "Diseñador de Logotipos e Identidad Visual",
    tools: ["Figma", "Canva", "Brand Systems", "Geometric Grid"],
    summaryEn:
      "Dedicated logos and visual identities crafted for BITBUSTERS, DNYANAI, and MOSAIC—combining simplicity, recall, and brand relevance.",
    summaryEs:
      "Logotipos e identidades visuales creadas para BITBUSTERS, DNYANAI y MOSAIC equilibrando simplicidad geométrica y recordación.",
    storyEn:
      "Each mark in this collection tackles a distinct domain: a tech-forward emblem for the BITBUSTERS development collective, a structured educational crest for DNYANAI, and a modular geometric mark for MOSAIC.",
    storyEs:
      "Cada logotipo responde a un contexto distinto: un emblema tecnológico para BITBUSTERS, una marca educativa estructurada para DNYANAI y un símbolo geométrico modular para MOSAIC.",
    palette: [
      { hex: "#000000", name: "Monolith Black" },
      { hex: "#17C1FE", name: "Brand Cyan" },
      { hex: "#A1A1AA", name: "Brushed Titanium" },
      { hex: "#F5F5F2", name: "Identity Chalk" },
    ],
  },
];

export const BRAND_LOGO_ASSETS: Record<string, string> = {
  bitbusters: "/assets/aistudio/bitbusters_grey.png",
  dextero: "/assets/aistudio/dextero_grey.png",
  dnyanai: "/assets/aistudio/dnyanai_grey.png",
  nst: "/assets/aistudio/nst_grey.png",
  pracx: "/assets/aistudio/pracx_grey.png",
  mosaic: "/assets/aistudio/mosaic_grey.png",
};

export const CLIENT_LOGOS: { id: string; name: string; logoSrc?: string }[] = [
  {
    id: "bitbusters",
    name: "BITBUSTERS",
    logoSrc: BRAND_LOGO_ASSETS.bitbusters,
  },
  { id: "dextero", name: "DEXTERO", logoSrc: BRAND_LOGO_ASSETS.dextero },
  { id: "dnyanai", name: "DNYANAI", logoSrc: BRAND_LOGO_ASSETS.dnyanai },
  { id: "nst", name: "NST", logoSrc: BRAND_LOGO_ASSETS.nst },
  { id: "pracx", name: "PRACX", logoSrc: BRAND_LOGO_ASSETS.pracx },
  { id: "mosaic", name: "MOSAIC", logoSrc: BRAND_LOGO_ASSETS.mosaic },
];

export const TIMELINE_ITEMS = [
  {
    year: "2024",
    date: { en: "2024", es: "2024" },
    category: { en: "Diploma Foundation", es: "Inicio del Diploma" },
    location: { en: "VES Polytechnic · Earth", es: "VES Polytechnic · Tierra" },
    title: {
      en: "Beginning of Diploma",
      es: "Inicio del Diploma en Ingeniería Informática",
    },
    role: {
      en: "Diploma in Computer Engineering · VES Polytechnic",
      es: "Diploma en Ingeniería Informática · VES Polytechnic",
    },
    description: {
      en: "Started my Diploma in Computer Engineering at VES Polytechnic—building core computer science foundations and exploring software development.",
      es: "Comencé el Diploma en Ingeniería Informática en VES Polytechnic, desarrollando fundamentos técnicos y explorando el software.",
    },
    highlight: false,
    current: false,
  },
  {
    year: "2024–25",
    date: { en: "2024–2025", es: "2024–2025" },
    category: {
      en: "Self-Taught Exploration",
      es: "Aprendizaje Independiente",
    },
    location: { en: "Earth", es: "Tierra" },
    title: {
      en: "Independent Learning & Exploration",
      es: "Aprendizaje Independiente y Exploración",
    },
    role: {
      en: "Self-Directed Web & UI/UX Building",
      es: "Desarrollo Web y Diseño UI/UX Autodidacta",
    },
    description: {
      en: "Seeking more practical exposure beyond classroom theory, I explored modern web technologies, UI systems, and independent hands-on builds.",
      es: "Buscando mayor práctica más allá del aula, exploré tecnologías web modernas, diseño UI y proyectos independientes.",
    },
    highlight: false,
    current: false,
  },
  {
    year: "2026",
    date: { en: "June – August 2026", es: "Junio – Agosto 2026" },
    category: {
      en: "Industry Internship · 3 Months",
      es: "Prácticas Profesionales · 3 Meses",
    },
    location: {
      en: "Dextero Business Solution Pvt. Ltd.",
      es: "Dextero Business Solution Pvt. Ltd.",
    },
    companyUrl: "https://dextero.in/",
    title: {
      en: "Dextero Business Solution Pvt. Ltd.",
      es: "Dextero Business Solution Pvt. Ltd.",
    },
    role: {
      en: "Web Development Intern · React, Next.js, TypeScript, Electron",
      es: "Prácticas de Desarrollo Web · React, Next.js, TypeScript, Electron",
    },
    description: {
      en: "Completed a three-month Web Development Internship contributing to live projects with React.js, Next.js, TypeScript, Tailwind CSS, Redux Toolkit, React Hook Form, Zod, TanStack Table, Shadcn UI, and Electron.",
      es: "Completé una pasantía de tres meses en desarrollo web contribuyendo en proyectos reales con React.js, Next.js, TypeScript, Tailwind CSS, Redux Toolkit, React Hook Form, Zod, TanStack Table, Shadcn UI y Electron.",
    },
    highlight: true,
    current: false,
  },
  {
    year: "2026",
    date: { en: "2026", es: "2026" },
    category: { en: "Web Collective", es: "Colectivo Web" },
    location: { en: "BITBUSTERS", es: "BITBUSTERS" },
    title: {
      en: "Building BITBUSTERS",
      es: "Creación de BITBUSTERS",
    },
    role: {
      en: "Lead Developer · bitbusters.netlify.app",
      es: "Desarrollador Principal · bitbusters.netlify.app",
    },
    description: {
      en: "Started BITBUSTERS as an independent web development collective focused on building scalable, reliable digital products and creative collaborations.",
      es: "Impulsé BITBUSTERS como colectivo independiente enfocado en productos digitales escalables y colaboraciones de desarrollo.",
    },
    highlight: false,
    current: false,
  },
  {
    year: "2026+",
    date: { en: "2026", es: "2026" },
    category: { en: "Multi-Disciplinary Craft", es: "Diseño y Desarrollo" },
    location: { en: "Earth · Remote", es: "Tierra · Remoto" },
    title: {
      en: "Expanding Across Design & Development",
      es: "Expansión en Diseño y Desarrollo",
    },
    role: {
      en: "Creative Developer | Designer & Developer",
      es: "Desarrollador Creativo | Diseñador y Desarrollador",
    },
    description: {
      en: "Shipped production web platforms, Electron desktop apps (GT AUTOS, MEDIFIND), institute websites (NST, DNYANAI), music cover art (PRACX), and brand identities (BITBUSTERS, DNYANAI, MOSAIC).",
      es: "Desarrollo de aplicaciones web y de escritorio (GT AUTOS, MEDIFIND), portales educativos (NST, DNYANAI), diseño musical (PRACX) e identidades visuales.",
    },
    highlight: true,
    current: true,
  },
  {
    year: "2027",
    date: { en: "2027 (Expected)", es: "2027 (Previsto)" },
    category: { en: "Academic Milestone", es: "Hito Académico" },
    location: { en: "VES Polytechnic · Earth", es: "VES Polytechnic · Tierra" },
    title: {
      en: "Diploma Completion (Expected)",
      es: "Finalización del Diploma (Prevista)",
    },
    role: {
      en: "Diploma in Computer Engineering · VES Polytechnic",
      es: "Diploma en Ingeniería Informática · VES Polytechnic",
    },
    description: {
      en: "Expected completion of Diploma in Computer Engineering at VES Polytechnic, combining formal engineering training with real-world product and design practice.",
      es: "Finalización prevista del Diploma en Ingeniería Informática en VES Polytechnic combinando base académica y práctica real.",
    },
    highlight: false,
    current: false,
  },
];

export const APPROACH_PROCESS = [
  {
    step: "01",
    title: { en: "Analyze", es: "Analiza" },
    body: {
      en: "Analyze the problem and understand the real requirements.",
      es: "Analizar el problema y comprender los requisitos reales.",
    },
  },
  {
    step: "02",
    title: { en: "Design", es: "Diseña" },
    body: {
      en: "Design a thoughtful visual direction and clear hierarchy.",
      es: "Diseñar una dirección visual cuidada y jerarquía clara.",
    },
  },
  {
    step: "03",
    title: { en: "Build", es: "Construye" },
    body: {
      en: "Build a functional, reliable solution across web or desktop.",
      es: "Construir una solución funcional y fiable en web o escritorio.",
    },
  },
  {
    step: "04",
    title: { en: "Repeat", es: "Repite" },
    body: {
      en: "Test, refine and repeat continuously.",
      es: "Probar, refinar y repetir continuamente.",
    },
  },
];

export const APPROACH_SERVICES = [
  {
    num: "01",
    id: "ui-ux-visual",
    titleLead: { en: "UI/UX & Visual", es: "Diseño UI/UX" },
    titleAccent: { en: "design", es: "y Visual" },
    summary: {
      en: "Designing intuitive, accessible and visually engaging interfaces with a strong focus on usability, layout clarity and responsive user journeys.",
      es: "Diseño interfaces intuitivas, accesibles y visualmente sólidas centradas en usabilidad, claridad estructural y experiencia de usuario.",
    },
    deliverablesHeading: {
      en: "Tools & Focus Areas (Figma · Canva · Lightroom):",
      es: "Herramientas y Áreas Clave (Figma · Canva · Lightroom):",
    },
    deliverables: {
      en: [
        "UI Design & UX Thinking for web and software interfaces",
        "Wireframing and structured information architecture",
        "Layout Design & Visual Hierarchy across breakpoints",
        "Responsive Design tuned for desktop, tablet and mobile",
        "Interactive design mockups prepared cleanly for development",
      ],
      es: [
        "Diseño UI y UX Thinking para interfaces web y software",
        "Wireframing y arquitectura de información estructurada",
        "Diseño de layout y jerarquía visual clara",
        "Diseño responsivo optimizado para escritorio y móvil",
        "Prototipos interactivos listos para implementación técnica",
      ],
    },
    projectSlug: "nst-website",
  },
  {
    num: "02",
    id: "web-software",
    titleLead: { en: "Web & Software", es: "Desarrollo Web" },
    titleAccent: { en: "development", es: "y Software" },
    summary: {
      en: "Transforming concepts and designs into responsive websites, functional full-stack team web applications and desktop software using modern TypeScript and React ecosystems.",
      es: "Transformo conceptos y diseños en sitios responsivos, aplicaciones web funcionales y software de escritorio con tecnologías modernas.",
    },
    deliverablesHeading: {
      en: "Core Stack & Platforms (Git · GitHub · VS Code · Netlify · Vercel · Cloudinary):",
      es: "Stack Tecnológico y Plataformas (Git · GitHub · VS Code · Netlify · Vercel · Cloudinary):",
    },
    deliverables: {
      en: [
        "Frontend Engineering with React.js, Next.js, TypeScript, JavaScript, HTML5 & CSS3",
        "Design-accurate styling with Tailwind CSS & Shadcn UI component systems",
        "State, Forms & Data Tables via Redux Toolkit, React Hook Form, Zod & TanStack Table",
        "Cross-platform Desktop Application development powered by Electron",
        "Cloud deployment, media workflows & version control via Git, Netlify, Vercel & Cloudinary",
      ],
      es: [
        "Ingeniería Frontend con React.js, Next.js, TypeScript, JavaScript, HTML5 y CSS3",
        "Estilizado fiel con Tailwind CSS y sistemas Shadcn UI",
        "Estado, formularios y tablas con Redux Toolkit, React Hook Form, Zod y TanStack Table",
        "Desarrollo de aplicaciones de escritorio multiplataforma con Electron",
        "Despliegue y control de versiones con Git, GitHub, Netlify, Vercel y Cloudinary",
      ],
    },
    projectSlug: "bitbusters",
  },
  {
    num: "03",
    id: "creative-branding",
    titleLead: { en: "Creative Direction", es: "Dirección Creativa" },
    titleAccent: { en: "& branding", es: "y Branding" },
    summary: {
      en: "Building visual identities and creative assets that help organizations, institutes and creators communicate clearly and stand out.",
      es: "Creación de identidades visuales y piezas gráficas que ayudan a marcas, instituciones y creadores a comunicar con impacto.",
    },
    deliverablesHeading: {
      en: "Focus Areas & Visual Toolkit (Canva · Figma · Lightroom):",
      es: "Áreas de Enfoque y Herramientas (Canva · Figma · Lightroom):",
    },
    deliverables: {
      en: [
        "Logo Design & distinctive Brand Identity marks (BITBUSTERS, DNYANAI, MOSAIC)",
        "Poster Design & high-impact Music Artwork (PRACX releases)",
        "Promotional Creatives & Marketing Flyers for institutes and campaigns",
        "Disciplined Visual Composition, typography pairing and color grading",
        "Print-ready and digital-ready creative deliverables",
      ],
      es: [
        "Diseño de logotipos e identidad visual (BITBUSTERS, DNYANAI, MOSAIC)",
        "Diseño de pósters y portadas musicales (PRACX)",
        "Creatividades promocionales y folletos de marketing",
        "Composición visual cuidada, tipografía y ajuste fotográfico",
        "Entregables preparados para soporte impreso y digital",
      ],
    },
    projectSlug: "brand-identity-collection",
  },
];
