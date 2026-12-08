import React, { useState } from 'react';
import { BRAND_PROFILE, type Language } from '../data/portfolioData';
import { RollText } from '../components/RollText';

interface LegalPageProps {
  lang: Language;
  initialTab?: 'legal' | 'privacy';
}

const LEGAL_COPY: Record<
  Language,
  {
    legalLead: string;
    legalAccent: string;
    privacyLead: string;
    privacyAccent: string;
    tabLegal: string;
    tabPrivacy: string;
    pubTitle: string;
    pubOwner: string;
    pubLocation: string;
    pubContactLabel: string;
    eyebrowSection: string;
    creditsTitle: string;
    creditsBody: string;
    ipTitle: string;
    ipBody: string;
    dataTitle: string;
    dataBody: string;
    cookiesBody: string;
  }
> = {
  en: {
    legalLead: 'Legal',
    legalAccent: 'notice.',
    privacyLead: 'Privacy',
    privacyAccent: 'policy.',
    tabLegal: 'Legal notice',
    tabPrivacy: 'Privacy policy',
    pubTitle: 'Website publisher',
    pubOwner: `Owner and publisher: ${BRAND_PROFILE.fullName}`,
    pubLocation: `Location: ${BRAND_PROFILE.location.en}`,
    pubContactLabel: 'Contact',
    eyebrowSection: 'INFORMATION',
    creditsTitle: 'Design & credits',
    creditsBody: `Design, development, brand identity and visuals: ${BRAND_PROFILE.fullName} · ${BRAND_PROFILE.organization}.`,
    ipTitle: 'Intellectual property',
    ipBody:
      'All text, visuals, logos, prototypes, and code presented on this website are protected by intellectual property laws.',
    dataTitle: 'Data collection',
    dataBody: `Information submitted via the contact form is used exclusively by ${BRAND_PROFILE.fullName} to respond to your project enquiry.`,
    cookiesBody:
      'Essential local preferences store your selected language and cookie consent choice for 180 days. You can update or withdraw consent anytime from the footer.',
  },
  es: {
    legalLead: 'Aviso',
    legalAccent: 'legal.',
    privacyLead: 'Política de',
    privacyAccent: 'privacidad.',
    tabLegal: 'Aviso legal',
    tabPrivacy: 'Privacidad',
    pubTitle: 'Editor del sitio',
    pubOwner: `Titular y editor: ${BRAND_PROFILE.fullName}`,
    pubLocation: `Ubicación: ${BRAND_PROFILE.location.es}`,
    pubContactLabel: 'Contacto',
    eyebrowSection: 'INFORMACIÓN',
    creditsTitle: 'Diseño y créditos',
    creditsBody: `Diseño, desarrollo, identidad visual y piezas: ${BRAND_PROFILE.fullName} · ${BRAND_PROFILE.organization}.`,
    ipTitle: 'Propiedad intelectual',
    ipBody:
      'Todos los textos, visuales, logotipos, prototipos y código mostrados en este sitio web están protegidos por leyes de propiedad intelectual.',
    dataTitle: 'Recogida de datos',
    dataBody: `La información enviada mediante el formulario de contacto es utilizada exclusivamente por ${BRAND_PROFILE.fullName} para responder a tu consulta.`,
    cookiesBody:
      'Las preferencias locales esenciales guardan el idioma seleccionado y tu consentimiento durante 180 días.',
  },
};

export const LegalPage: React.FC<LegalPageProps> = ({ lang, initialTab = 'legal' }) => {
  const [tab, setTab] = useState<'legal' | 'privacy'>(initialTab);
  const l = LEGAL_COPY[lang];

  return (
    <div className="legal-page section-pad">
      <p className="eyebrow">
        {BRAND_PROFILE.fullName.toUpperCase()} / {l.eyebrowSection}
      </p>
      <h1>
        {tab === 'legal' ? (
          <>
            {l.legalLead} <br />
            <em>{l.legalAccent}</em>
          </>
        ) : (
          <>
            {l.privacyLead} <br />
            <em>{l.privacyAccent}</em>
          </>
        )}
      </h1>

      <div
        className="legal-navigation"
        role="tablist"
        aria-label={lang === 'es' ? 'Secciones legales' : 'Legal sections'}
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'legal'}
          onClick={() => setTab('legal')}
        >
          <RollText text={l.tabLegal} />
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'privacy'}
          onClick={() => setTab('privacy')}
        >
          <RollText text={l.tabPrivacy} />
        </button>
      </div>

      {tab === 'legal' ? (
        <div className="legal-group fade-swap">
          <section>
            <h2>{l.pubTitle}</h2>
            <div>
              <p>{l.pubOwner}</p>
              <p>{l.pubLocation}</p>
              <p>
                {l.pubContactLabel}: {BRAND_PROFILE.email}
              </p>
            </div>
          </section>
          <section>
            <h2>{l.creditsTitle}</h2>
            <div>
              <p>{l.creditsBody}</p>
            </div>
          </section>
          <section>
            <h2>{l.ipTitle}</h2>
            <div>
              <p>{l.ipBody}</p>
            </div>
          </section>
        </div>
      ) : (
        <div id="privacy" className="legal-group fade-swap">
          <section>
            <h2>{l.dataTitle}</h2>
            <div>
              <p>{l.dataBody}</p>
            </div>
          </section>
          <section>
            <h2>Cookies</h2>
            <div>
              <p>{l.cookiesBody}</p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
