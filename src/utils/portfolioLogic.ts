export type Language = 'en' | 'es';

export type ProjectCollection = 'development' | 'visual-design';

export interface ProjectItem {
  slug: string;
  title: string;
  year: string;
  collection: ProjectCollection;
  disciplines: string[];
  featuredHome?: boolean;
  homeRow?: 'featured-1' | 'pair-1' | 'featured-2' | 'pair-2' | 'pair-3';
  format?: 'landscape' | 'portrait' | 'square';
  imageSrc: string;
  imageAlt: string;
  roleEn: string;
  roleEs: string;
  summaryEn: string;
  summaryEs: string;
  storyEn: string;
  storyEs: string;
  tools: string[];
  palette: { hex: string; name: string }[];
  client: string;
  liveUrl?: string;
}

export interface ContactFormInput {
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  interest: string;
  message: string;
  consent: boolean;
  honeypot?: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormInput, string>>;
}

export interface ChapterState {
  opacity: number;
  blurPx: number;
  translateY: number;
  active: boolean;
}

export interface HeroStageComputed {
  heroCopyOpacity: number;
  heroCopyBlurPx: number;
  heroCopyInteractive: boolean;
  clientsOpacity: number;
  logoOpacity: number;
  logoOffsetXPercent: number;
  logoOffsetYPercent: number;
  logoScale: number;
  logoScrollRotY: number;
  logoScrollRotX: number;
  storyLightOpacity: number;
  chapters: [ChapterState, ChapterState, ChapterState, ChapterState];
}

export interface PixelCell {
  col: number;
  row: number;
  x: number;
  y: number;
  size: number;
  intensity: number;
  sampleOffsetX: number;
  sampleOffsetY: number;
  renderOffsetX: number;
  renderOffsetY: number;
  shimmer: number;
  cyanTint: boolean;
  scale: number;
  wireframeOnly: boolean;
  scanBoost: number;
  chromaticShift: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function computeChapterWindow(p: number, start: number, peakIn: number, peakOut: number, end: number): ChapterState {
  if (p <= start || p >= end) {
    return { opacity: 0, blurPx: 14, translateY: p <= start ? 28 : -28, active: false };
  }
  let opacity = 1;
  let blurPx = 0;
  let translateY = 0;

  if (p < peakIn) {
    const t = smoothstep(start, peakIn, p);
    opacity = t;
    blurPx = (1 - t) * 14;
    translateY = (1 - t) * 24;
  } else if (p > peakOut) {
    const t = smoothstep(peakOut, end, p);
    opacity = 1 - t;
    blurPx = t * 14;
    translateY = -t * 24;
  }

  return {
    opacity: Number(opacity.toFixed(4)),
    blurPx: Number(blurPx.toFixed(2)),
    translateY: Number(translateY.toFixed(2)),
    active: opacity > 0.2,
  };
}

/**
 * Pure scroll-choreography solver for the 500svh sticky hero stage.
 */
export function computeHeroStageState(rawProgress: number, isMobile = false): HeroStageComputed {
  const p = clamp01(rawProgress);

  const heroFadeOut = smoothstep(0.02, 0.16, p);
  const heroCopyOpacity = Number((1 - heroFadeOut).toFixed(4));
  const heroCopyBlurPx = Number((heroFadeOut * 12).toFixed(2));
  const clientsOpacity = Number((1 - smoothstep(0.01, 0.12, p)).toFixed(4));

  const logoFadeIn = smoothstep(0.05, 0.18, p);
  const logoFadeOut = 1 - smoothstep(0.92, 1.0, p);
  const logoOpacity = Number((logoFadeIn * logoFadeOut).toFixed(4));

  const c1 = computeChapterWindow(p, 0.12, 0.2, 0.3, 0.37);
  const c2 = computeChapterWindow(p, 0.34, 0.41, 0.52, 0.59);
  const c3 = computeChapterWindow(p, 0.56, 0.63, 0.74, 0.81);
  const c4 = computeChapterWindow(p, 0.78, 0.85, 0.94, 1.0);

  let logoOffsetXPercent = 0;
  let logoOffsetYPercent = 0;
  let logoScale = 1;

  if (!isMobile) {
    const toLeft = smoothstep(0.32, 0.43, p);
    const toRight = smoothstep(0.54, 0.65, p);
    const toCenterTop = smoothstep(0.76, 0.87, p);

    logoOffsetXPercent = lerp(0, -22, toLeft);
    logoOffsetXPercent = lerp(logoOffsetXPercent, 22, toRight);
    logoOffsetXPercent = lerp(logoOffsetXPercent, 0, toCenterTop);

    logoOffsetYPercent = lerp(10, 0, toLeft);
    logoOffsetYPercent = lerp(logoOffsetYPercent, -24, toCenterTop);

    logoScale = lerp(0.92, 1.08, toLeft);
    logoScale = lerp(logoScale, 0.84, toCenterTop);
  } else {
    const toTop = smoothstep(0.76, 0.88, p);
    logoOffsetYPercent = lerp(12, -18, toTop);
    logoScale = lerp(0.9, 0.78, toTop);
  }

  const storyLightOpacity = Number((smoothstep(0.12, 0.24, p) * (1 - smoothstep(0.9, 1.0, p))).toFixed(4));

  return {
    heroCopyOpacity,
    heroCopyBlurPx,
    heroCopyInteractive: heroCopyOpacity > 0.35,
    clientsOpacity,
    logoOpacity,
    logoOffsetXPercent: Number(logoOffsetXPercent.toFixed(2)),
    logoOffsetYPercent: Number(logoOffsetYPercent.toFixed(2)),
    logoScale: Number(logoScale.toFixed(3)),
    logoScrollRotY: Number((p * Math.PI * 2.2).toFixed(4)),
    logoScrollRotX: Number((Math.sin(p * Math.PI * 2) * 0.28).toFixed(4)),
    storyLightOpacity,
    chapters: [c1, c2, c3, c4],
  };
}

function hashCell(col: number, row: number): number {
  const n = Math.sin(col * 127.1 + row * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Computes grid-locked futuristic optical pixel matrix cells around a pointer location,
 * combining kinetic tile scaling, outer wireframe nodes, telemetry scanwaves, and velocity-reactive cyan split.
 */
export function computePixelMosaicCells(
  width: number,
  height: number,
  pointerX: number,
  pointerY: number,
  energy: number,
  cellSize = 8,
  radius = 165,
  timeSec = 0,
  velX = 0,
  velY = 0
): PixelCell[] {
  if (width <= 0 || height <= 0 || energy <= 0.008) return [];
  const clampedEnergy = clamp01(energy);
  const speed = Math.min(24, Math.hypot(velX, velY));
  const speedNorm = clamp01(speed / 18);
  const effectiveRadius = radius * (0.78 + 0.22 * clampedEnergy) + speed * 0.75;

  const startCol = Math.max(0, Math.floor((pointerX - effectiveRadius) / cellSize));
  const endCol = Math.min(Math.ceil(width / cellSize) - 1, Math.floor((pointerX + effectiveRadius) / cellSize));
  const startRow = Math.max(0, Math.floor((pointerY - effectiveRadius) / cellSize));
  const endRow = Math.min(Math.ceil(height / cellSize) - 1, Math.floor((pointerY + effectiveRadius) / cellSize));

  const scanPhase = (timeSec * 1.45) % 1;
  const scanRadius = scanPhase * effectiveRadius;

  const cells: PixelCell[] = [];
  for (let row = startRow; row <= endRow; row++) {
    for (let col = startCol; col <= endCol; col++) {
      const cx = (col + 0.5) * cellSize;
      const cy = (row + 0.5) * cellSize;
      const dx = cx - pointerX;
      const dy = cy - pointerY;
      const dist = Math.hypot(dx, dy);

      if (dist <= effectiveRadius) {
        const radial = smoothstep(0, 1, 1 - dist / effectiveRadius);
        const envelope = Math.pow(radial, 0.8);

        const h = hashCell(col, row);
        const twinkle = 0.5 + 0.5 * Math.sin(timeSec * 2.4 + h * Math.PI * 2);
        const pulseMod = 0.86 + 0.14 * twinkle;

        // Concentric radar/telemetry pulse sweeping outward from pointer
        const scanDist = Math.abs(dist - scanRadius);
        const scanBandWidth = Math.max(18, effectiveRadius * 0.16);
        const scanBoost = Number(
          (Math.max(0, 1 - scanDist / scanBandWidth) * clampedEnergy * (0.35 + 0.65 * radial)).toFixed(3)
        );

        const intensity = Number((envelope * clampedEnergy * pulseMod).toFixed(3));
        const shimmerWave = Math.max(0, Math.sin(timeSec * 2.4 + h * 12.566));
        const shimmer = Number(
          Math.min(1, Math.pow(shimmerWave, 2.0) * envelope * clampedEnergy + scanBoost * 0.45).toFixed(3)
        );

        // Futuristic tile kinetic scale from outer wireframe edge -> sharp core
        const scale = Number((0.46 + 0.48 * Math.pow(radial, 0.65)).toFixed(3));
        const wireframeOnly = radial < 0.34;
        const chromaticShift = Number(
          Math.min(1, (speedNorm * 0.75 + scanBoost * 0.45) * radial).toFixed(3)
        );

        if (intensity > 0.06) {
          cells.push({
            col,
            row,
            x: col * cellSize,
            y: row * cellSize,
            size: cellSize,
            intensity,
            sampleOffsetX: 0,
            sampleOffsetY: 0,
            renderOffsetX: 0,
            renderOffsetY: 0,
            shimmer,
            cyanTint: (h > 0.66 && shimmerWave > 0.45) || scanBoost > 0.42,
            scale,
            wireframeOnly,
            scanBoost,
            chromaticShift,
          });
        }
      }
    }
  }
  return cells;
}

export interface FluidDisplacementSample {
  dx: number;
  dy: number;
  tint: number;
}

/**
 * Zero-allocation hot-path fluid wave kernel writing [dx, dy, tint] into `out`.
 */
export function computeFluidTextInto(
  out: Float64Array,
  x: number,
  y: number,
  pointerX: number,
  pointerY: number,
  velX: number,
  velY: number,
  energy: number,
  timeSec: number,
  radius = 165
): void {
  const clampedEnergy = energy < 0 ? 0 : energy > 1 ? 1 : energy;
  if (clampedEnergy <= 0.005 || radius <= 0) {
    out[0] = 0;
    out[1] = 0;
    out[2] = 0;
    return;
  }

  const rx = x - pointerX;
  const ry = y - pointerY;
  const distSq = rx * rx + ry * ry;
  const radiusSq = radius * radius;
  if (distSq >= radiusSq) {
    out[0] = 0;
    out[1] = 0;
    out[2] = 0;
    return;
  }

  const dist = Math.sqrt(distSq);
  const t = 1 - dist / radius;
  const falloff = t * t * (3 - 2 * t);
  const weight = Math.pow(falloff, 1.35) * clampedEnergy;

  const waveX =
    Math.sin(y * 0.055 - timeSec * 4.4 + rx * 0.022) * 9.5 +
    Math.cos((x + y) * 0.032 + timeSec * 3.1) * 4.5;
  const waveY =
    Math.cos(x * 0.048 + timeSec * 3.8 - ry * 0.024) * 7.5 +
    Math.sin((x - y) * 0.036 - timeSec * 2.9) * 3.5;

  const dragX = velX * 0.85 < -28 ? -28 : velX * 0.85 > 28 ? 28 : velX * 0.85;
  const dragY = velY * 0.65 < -20 ? -20 : velY * 0.65 > 20 ? 20 : velY * 0.65;

  out[0] = (waveX - dragX * 0.55) * weight;
  out[1] = (waveY - dragY * 0.55) * weight;
  const crest = 0.5 + 0.5 * Math.sin(dist * 0.045 - timeSec * 4.8);
  const rawTint = weight * (0.58 + 0.42 * crest);
  out[2] = rawTint < 0 ? 0 : rawTint > 1 ? 1 : rawTint;
}

const _sharedFluidOut = new Float64Array(3);

/**
 * Computes continuous viscous fluid wave displacement and cyan liquid tint
 * at point (x, y) driven by hover energy, pointer proximity, velocity wake, and time.
 */
export function computeFluidTextDisplacement(
  x: number,
  y: number,
  pointerX: number,
  pointerY: number,
  velX: number,
  velY: number,
  energy: number,
  timeSec: number,
  radius = 165
): FluidDisplacementSample {
  computeFluidTextInto(
    _sharedFluidOut,
    x,
    y,
    pointerX,
    pointerY,
    velX,
    velY,
    energy,
    timeSec,
    radius
  );
  return {
    dx: Number(_sharedFluidOut[0].toFixed(3)),
    dy: Number(_sharedFluidOut[1].toFixed(3)),
    tint: Number(_sharedFluidOut[2].toFixed(3)),
  };
}

export interface TransitionGridConfig {
  count: number;
  center: number;
  stepMs: number;
  trailGapMs: number;
}

/**
 * Matches PageTransition tile columns cleanly to the active responsive grid
 * so desktop renders 14 tracks and mobile renders 6 full-height tracks in a single row.
 */
export function computeTransitionTiles(isMobile: boolean): TransitionGridConfig {
  if (isMobile) {
    return {
      count: 6,
      center: 2.5,
      stepMs: 42,
      trailGapMs: 70,
    };
  }
  return {
    count: 14,
    center: 6.5,
    stepMs: 20,
    trailGapMs: 70,
  };
}

export function toggleLanguageCode(current: Language): Language {
  return current === 'en' ? 'es' : 'en';
}

export function filterProjectsByDiscipline(
  projects: ProjectItem[],
  discipline: string,
  collection: 'all' | ProjectCollection = 'all'
): ProjectItem[] {
  const byCollection =
    collection === 'all'
      ? projects
      : projects.filter((project) => project.collection === collection);

  if (!discipline || discipline === 'All') {
    return byCollection;
  }
  return byCollection.filter((project) => project.disciplines.includes(discipline));
}

const DISCIPLINE_TRANSLATIONS: Record<string, { en: string; es: string }> = {
  All: { en: 'All', es: 'Todos' },
  'Web Development': { en: 'Web Development', es: 'Desarrollo Web' },
  'Desktop Application': { en: 'Desktop Application', es: 'Aplicación de Escritorio' },
  'UI/UX': { en: 'UI/UX', es: 'UI/UX' },
  'Graphic Design': { en: 'Graphic Design', es: 'Diseño Gráfico' },
  Branding: { en: 'Branding', es: 'Branding' },
  Organization: { en: 'Organization', es: 'Organización' },
  'Full-Stack Team Project': { en: 'Full-Stack Team Project', es: 'Proyecto Full-Stack' },
  'UI Development': { en: 'UI Development', es: 'Desarrollo UI' },
  Frontend: { en: 'Frontend', es: 'Frontend' },
  'Music Artwork': { en: 'Music Artwork', es: 'Portadas Musicales' },
  'Poster Design': { en: 'Poster Design', es: 'Diseño de Pósters' },
  'Marketing Creatives': { en: 'Marketing Creatives', es: 'Creatividades Marketing' },
  'Print Design': { en: 'Print Design', es: 'Diseño Impreso' },
  'Logo Design': { en: 'Logo Design', es: 'Diseño de Logotipos' },
  'Visual Identity': { en: 'Visual Identity', es: 'Identidad Visual' },
};

export function getDisciplineLabel(discipline: string, lang: Language): string {
  const entry = DISCIPLINE_TRANSLATIONS[discipline];
  if (!entry) return discipline;
  return entry[lang] || discipline;
}

export function stepTestimonialIndex(current: number, delta: number, total: number): number {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(total - 1, current + delta));
}

export function splitRollChars(text: string): { char: string; delayMs: number }[] {
  return Array.from(text).map((char, index) => ({
    char,
    delayMs: Math.min(index * 13, 156),
  }));
}

export function formatVisitorDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;

  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  if (hours > 0) {
    return `${hours} h ${mm} m ${ss} s`;
  }
  return `${mm} m ${ss} s`;
}

const VALIDATION_MESSAGES: Record<
  Language,
  {
    honeypot: string;
    firstName: string;
    lastName: string;
    emailRequired: string;
    emailInvalid: string;
    interest: string;
    message: string;
    consent: string;
  }
> = {
  en: {
    honeypot: 'Invalid submission.',
    firstName: 'First name is required.',
    lastName: 'Last name is required.',
    emailRequired: 'Email is required.',
    emailInvalid: 'Please enter a valid email address.',
    interest: 'Please select an area of interest.',
    message: 'Please share at least 10 characters about your project.',
    consent: 'Please confirm your consent to send this enquiry.',
  },
  es: {
    honeypot: 'Envío no válido.',
    firstName: 'El nombre es obligatorio.',
    lastName: 'El apellido es obligatorio.',
    emailRequired: 'El correo electrónico es obligatorio.',
    emailInvalid: 'Introduce una dirección de correo válida.',
    interest: 'Selecciona un área de interés.',
    message: 'Comparte al menos 10 caracteres sobre tu proyecto.',
    consent: 'Confirma tu consentimiento para enviar esta consulta.',
  },
};

export function validateContactForm(input: ContactFormInput, lang: Language = 'en'): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormInput, string>> = {};
  const msg = VALIDATION_MESSAGES[lang] ?? VALIDATION_MESSAGES.en;

  if (input.honeypot && input.honeypot.trim().length > 0) {
    return { valid: false, errors: { message: msg.honeypot } };
  }

  if (!input.firstName.trim()) {
    errors.firstName = msg.firstName;
  }
  if (!input.lastName.trim()) {
    errors.lastName = msg.lastName;
  }
  const emailTrimmed = input.email.trim();
  if (!emailTrimmed) {
    errors.email = msg.emailRequired;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
    errors.email = msg.emailInvalid;
  }
  if (!input.interest.trim()) {
    errors.interest = msg.interest;
  }
  if (input.message.trim().length < 10) {
    errors.message = msg.message;
  }
  if (!input.consent) {
    errors.consent = msg.consent;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatTelegramContactMessage(input: {
  firstName: string;
  lastName: string;
  company?: string;
  email: string;
  interest: string;
  message: string;
  lang?: Language;
}): string {
  const fullName = `${input.firstName.trim()} ${input.lastName.trim()}`.trim() || 'Not provided';
  const company = input.company && input.company.trim() ? input.company.trim() : 'Not provided';
  const email = input.email.trim();
  const interest = input.interest.trim() || 'Not specified';
  const langLabel = input.lang === 'es' ? 'ES' : 'EN';
  const message = input.message.trim();

  return [
    'New Portfolio Contact Inquiry',
    '',
    `Name: ${fullName}`,
    `Email: ${email}`,
    `Organization / Project: ${company}`,
    `Area of Interest: ${interest}`,
    `Language: ${langLabel}`,
    '',
    'Message:',
    message,
  ].join('\n');
}
