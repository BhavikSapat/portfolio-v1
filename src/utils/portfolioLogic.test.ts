import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeHeroStageState,
  computePixelMosaicCells,
  computeFluidTextDisplacement,
  computeTransitionTiles,
  filterProjectsByDiscipline,
  getDisciplineLabel,
  splitRollChars,
  formatVisitorDuration,
  stepTestimonialIndex,
  toggleLanguageCode,
  validateContactForm,
  formatTelegramContactMessage,
  type ProjectItem,
} from './portfolioLogic';

test('computeHeroStageState shows initial hero at progress 0 and hides chapters', () => {
  const s = computeHeroStageState(0, false);
  assert.equal(s.heroCopyOpacity, 1);
  assert.equal(s.heroCopyInteractive, true);
  assert.equal(s.clientsOpacity, 1);
  assert.equal(s.logoOpacity, 0);
  assert.equal(s.chapters[0].opacity, 0);
});

test('computeHeroStageState activates each story chapter in sequence and shifts 3D logo', () => {
  const c1 = computeHeroStageState(0.24, false);
  assert.equal(c1.heroCopyInteractive, false);
  assert.ok(c1.chapters[0].opacity > 0.9);
  assert.ok(c1.logoOpacity > 0.9);

  const c2 = computeHeroStageState(0.46, false);
  assert.ok(c2.chapters[1].opacity > 0.9);
  assert.ok(c2.logoOffsetXPercent < -10);

  const c3 = computeHeroStageState(0.68, false);
  assert.ok(c3.chapters[2].opacity > 0.9);
  assert.ok(c3.logoOffsetXPercent > 10);

  const c4 = computeHeroStageState(0.89, false);
  assert.ok(c4.chapters[3].opacity > 0.9);
  assert.ok(c4.logoOffsetYPercent < -15);
});

test('computePixelMosaicCells produces grid-locked pixel cells with smooth shimmer cadence', () => {
  assert.equal(computePixelMosaicCells(800, 450, 400, 225, 0).length, 0);
  const cellsT1 = computePixelMosaicCells(800, 450, 400, 225, 1, 16, 195, 0.25, 0, 0);
  const cellsT2 = computePixelMosaicCells(800, 450, 400, 225, 1, 16, 195, 1.05, 0, 0);
  assert.ok(cellsT1.length > 20);
  assert.ok(cellsT2.length > 20);

  for (const c of cellsT1) {
    assert.ok(c.intensity > 0 && c.intensity <= 1);
    assert.equal(c.size, 16);
    assert.equal(c.renderOffsetX, 0);
    assert.equal(c.renderOffsetY, 0);
    assert.equal(c.sampleOffsetX, 0);
    assert.equal(c.sampleOffsetY, 0);
  }

  // Stationary hover over time gently updates cell twinkle intensity and shimmer
  const shimmerChanged = cellsT1.filter((c, idx) => {
    const other = cellsT2[idx];
    return other && Math.abs(c.shimmer - other.shimmer) > 0.02;
  }).length;
  assert.ok(shimmerChanged > 10);

  // Moving cursor slightly expands the clean spotlight radius
  const cellsVel = computePixelMosaicCells(800, 450, 400, 225, 1, 16, 195, 0.25, 18, -12);
  assert.ok(cellsVel.length >= cellsT1.length);

  // Smaller 8px pixel cells preserve high tile density rather than reducing quantity
  const fineCells = computePixelMosaicCells(800, 450, 400, 225, 1, 8, 165, 0.25, 0, 0);
  assert.equal(fineCells[0].size, 8);
  assert.ok(fineCells.length >= cellsT1.length);

  // Futuristic matrix fields: outer ring uses wireframeOnly, inner core scales up, scanBoost pulses
  const hasWireframe = cellsT1.some((c) => c.wireframeOnly);
  const hasSolidCore = cellsT1.some((c) => !c.wireframeOnly && c.scale > 0.75);
  assert.equal(hasWireframe, true);
  assert.equal(hasSolidCore, true);
  const hasChromaticVel = cellsVel.some((c) => c.chromaticShift > 0.35);
  assert.equal(hasChromaticVel, true);
});

test('computeFluidTextDisplacement flows smoothly inside cursor radius and zeros outside', () => {
  const idle = computeFluidTextDisplacement(200, 60, 200, 60, 0, 0, 0, 1.0);
  assert.equal(idle.dx, 0);
  assert.equal(idle.dy, 0);
  assert.equal(idle.tint, 0);

  const far = computeFluidTextDisplacement(500, 60, 100, 60, 12, 0, 1, 1.0, 165);
  assert.equal(far.dx, 0);
  assert.equal(far.dy, 0);
  assert.equal(far.tint, 0);

  const nearA = computeFluidTextDisplacement(210, 62, 200, 60, 14, -4, 1, 0.5, 165);
  const nearB = computeFluidTextDisplacement(210, 62, 200, 60, 14, -4, 1, 1.2, 165);
  assert.ok(Math.hypot(nearA.dx, nearA.dy) > 0.5);
  assert.ok(nearA.tint > 0.4);
  assert.notEqual(nearA.dx, nearB.dx);
});

test('computeTransitionTiles keeps a single full-height row on both mobile and desktop', () => {
  const desktop = computeTransitionTiles(false);
  assert.equal(desktop.count, 14);
  assert.equal(desktop.center, 6.5);

  const mobile = computeTransitionTiles(true);
  assert.equal(mobile.count, 6);
  assert.equal(mobile.center, 2.5);
});

test('toggleLanguageCode toggles between en and es only', () => {
  assert.equal(toggleLanguageCode('en'), 'es');
  assert.equal(toggleLanguageCode('es'), 'en');
});

test('filterProjectsByDiscipline filters by collection and discipline accurately', () => {
  const sample: ProjectItem[] = [
    {
      slug: 'bitbusters',
      title: 'BITBUSTERS',
      year: '2026',
      collection: 'development',
      disciplines: ['Web Development', 'Organization', 'Branding'],
      imageSrc: '/src/assets/images/bitbusters_studio_display_1796580786767.jpg',
      imageAlt: 'BITBUSTERS',
      roleEn: 'Lead Developer',
      roleEs: 'Desarrollador Principal',
      summaryEn: '',
      summaryEs: '',
      storyEn: '',
      storyEs: '',
      tools: ['React.js', 'TypeScript'],
      palette: [],
      client: 'BITBUSTERS Organization',
      liveUrl: 'https://bitbusters.netlify.app/',
    },
    {
      slug: 'pracx-music-artwork',
      title: 'PRACX | Music Artwork',
      year: '2026',
      collection: 'visual-design',
      disciplines: ['Graphic Design', 'Music Artwork', 'Poster Design'],
      imageSrc: '/src/assets/images/pracx_music_artwork_1796580844475.jpg',
      imageAlt: 'PRACX',
      roleEn: 'Graphic Designer',
      roleEs: 'Diseñador Gráfico',
      summaryEn: '',
      summaryEs: '',
      storyEn: '',
      storyEs: '',
      tools: ['Figma', 'Canva'],
      palette: [],
      client: 'PRACX',
    },
  ];
  assert.equal(filterProjectsByDiscipline(sample, 'All').length, 2);
  assert.equal(filterProjectsByDiscipline(sample, 'All', 'development').length, 1);
  assert.equal(filterProjectsByDiscipline(sample, 'All', 'visual-design').length, 1);
  assert.equal(filterProjectsByDiscipline(sample, 'Web Development').length, 1);
  assert.equal(filterProjectsByDiscipline(sample, 'Graphic Design', 'development').length, 0);
});

test('stepTestimonialIndex clamps to bounds', () => {
  assert.equal(stepTestimonialIndex(0, -1, 2), 0);
  assert.equal(stepTestimonialIndex(0, 1, 2), 1);
  assert.equal(stepTestimonialIndex(1, 1, 2), 1);
});

test('splitRollChars preserves spaces and staggers smooth delays', () => {
  const chars = splitRollChars('Work');
  assert.equal(chars.length, 4);
  assert.equal(chars[0].delayMs, 0);
  assert.equal(chars[3].delayMs, 39);
});

test('formatVisitorDuration formats seconds, minutes, hours and clamps negative values', () => {
  assert.equal(formatVisitorDuration(-10), '00 m 00 s');
  assert.equal(formatVisitorDuration(5), '00 m 05 s');
  assert.equal(formatVisitorDuration(84), '01 m 24 s');
  assert.equal(formatVisitorDuration(3665), '1 h 01 m 05 s');
});

test('validateContactForm validates in en and es and accepts valid input', () => {
  const invalidEs = validateContactForm(
    {
      firstName: '',
      lastName: 'Sapat',
      company: '',
      email: 'not-an-email',
      interest: '',
      message: 'hi',
      consent: false,
    },
    'es'
  );
  assert.equal(invalidEs.valid, false);
  assert.ok(invalidEs.errors.firstName?.includes('obligatorio'));

  const valid = validateContactForm({
    firstName: 'Bhavik',
    lastName: 'Sapat',
    company: 'Studio',
    email: 'sapatbavik101@gmail.com',
    interest: 'UX/UI design',
    message: 'Looking to redesign our product platform and brand identity.',
    consent: true,
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('getDisciplineLabel translates disciplines cleanly into Spanish while preserving fallback', () => {
  assert.equal(getDisciplineLabel('All', 'es'), 'Todos');
  assert.equal(getDisciplineLabel('Web Development', 'es'), 'Desarrollo Web');
  assert.equal(getDisciplineLabel('Desktop Application', 'es'), 'Aplicación de Escritorio');
  assert.equal(getDisciplineLabel('Web Development', 'en'), 'Web Development');
  assert.equal(getDisciplineLabel('UI/UX', 'es'), 'UI/UX');
});

test('formatTelegramContactMessage includes contact details, optional company, and message body', () => {
  const formatted = formatTelegramContactMessage({
    firstName: 'Bhavik',
    lastName: 'Sapat',
    company: 'BITBUSTERS',
    email: 'hello@example.com',
    interest: 'Web & Software Development',
    message: 'Need a modern web platform with TypeScript.',
    lang: 'en',
  });
  assert.ok(formatted.includes('New Portfolio Contact Inquiry'));
  assert.ok(formatted.includes('Name: Bhavik Sapat'));
  assert.ok(formatted.includes('Email: hello@example.com'));
  assert.ok(formatted.includes('Organization / Project: BITBUSTERS'));
  assert.ok(formatted.includes('Area of Interest: Web & Software Development'));
  assert.ok(formatted.includes('Need a modern web platform with TypeScript.'));

  const minimal = formatTelegramContactMessage({
    firstName: 'Ana',
    lastName: 'Gomez',
    email: 'ana@example.com',
    interest: 'UI/UX & Visual Design',
    message: 'Consulta sobre diseño UI/UX para aplicación móvil.',
    lang: 'es',
  });
  assert.ok(minimal.includes('Organization / Project: Not provided'));
  assert.ok(minimal.includes('Language: ES'));
});
