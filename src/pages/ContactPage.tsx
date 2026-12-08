import React, { useEffect, useState } from 'react';
import { BRAND_PROFILE, type Language } from '../data/portfolioData';
import { validateContactForm, type ContactFormInput } from '../utils/portfolioLogic';
import { ArrowUpRight, GitHubIcon, InstagramIcon, LinkedInIcon } from '../components/BrandMark';
import { RollText } from '../components/RollText';

interface ContactPageProps {
  lang: Language;
  onNavigate: (path: string) => void;
}

const INITIAL_FORM: ContactFormInput = {
  firstName: '',
  lastName: '',
  company: '',
  email: '',
  interest: '',
  message: '',
  consent: false,
  honeypot: '',
};

const CONTACT_COPY: Record<
  Language,
  {
    eyebrow: string;
    lead: string;
    accent: string;
    intro: string;
    note: string;
    firstName: string;
    lastName: string;
    company: string;
    email: string;
    interest: string;
    interestSelect: string;
    optUiUx: string;
    optWeb: string;
    optDesktop: string;
    optBrand: string;
    message: string;
    placeholder: string;
    consentLead: string;
    privacyLink: string;
    submit: string;
    submitting: string;
    success: string;
    genericError: string;
    emailHeading: string;
    locationLabel: string;
    organizationLabel: string;
    elsewhere: string;
  }
> = {
  en: {
    eyebrow: 'Contact',
    lead: 'Have an idea?',
    accent: "Let's build it.",
    intro:
      'Open to interesting projects, creative collaborations, development opportunities and conversations around technology and design.',
    note: 'Fields marked * are required.',
    firstName: 'First name *',
    lastName: 'Last name *',
    company: 'Organization / project name',
    email: 'Email *',
    interest: 'Area of interest *',
    interestSelect: 'Select an area of interest',
    optUiUx: 'UI/UX & Visual Design',
    optWeb: 'Web & Software Development',
    optDesktop: 'Desktop Application (Electron)',
    optBrand: 'Creative Direction & Branding',
    message: 'Your message *',
    placeholder: 'Tell me about your idea, collaboration or opportunity...',
    consentLead: 'I agree to my information being used to respond to my enquiry, in accordance with the ',
    privacyLink: 'privacy policy',
    submit: 'Send message',
    submitting: 'Sending...',
    success: `Thank you! Your message for ${BRAND_PROFILE.fullName} has been sent.`,
    genericError: 'Unable to send your message right now. Please try again.',
    emailHeading: 'Email',
    locationLabel: 'Location',
    organizationLabel: 'Organization',
    elsewhere: 'Links & Socials',
  },
  es: {
    eyebrow: 'Contacto',
    lead: '¿Tienes una idea?',
    accent: 'Construyámosla.',
    intro:
      'Abierto a proyectos interesantes, colaboraciones creativas, oportunidades de desarrollo y conversaciones sobre tecnología y diseño.',
    note: 'Los campos marcados con * son obligatorios.',
    firstName: 'Nombre *',
    lastName: 'Apellido *',
    company: 'Organización / nombre del proyecto',
    email: 'Correo electrónico *',
    interest: 'Área de interés *',
    interestSelect: 'Selecciona un área de interés',
    optUiUx: 'Diseño UI/UX y Visual',
    optWeb: 'Desarrollo Web y Software',
    optDesktop: 'Aplicación de Escritorio (Electron)',
    optBrand: 'Dirección Creativa y Branding',
    message: 'Tu mensaje *',
    placeholder: 'Cuéntame sobre tu idea, colaboración u oportunidad...',
    consentLead: 'Acepto que mi información sea utilizada para responder a mi consulta según la ',
    privacyLink: 'política de privacidad',
    submit: 'Enviar mensaje',
    submitting: 'Enviando...',
    success: `¡Gracias! Tu mensaje para ${BRAND_PROFILE.fullName} ha sido enviado.`,
    genericError: 'No se pudo enviar tu mensaje en este momento. Inténtalo de nuevo.',
    emailHeading: 'Correo electrónico',
    locationLabel: 'Ubicación',
    organizationLabel: 'Organización',
    elsewhere: 'Enlaces y Redes',
  },
};

export const ContactPage: React.FC<ContactPageProps> = ({ lang, onNavigate }) => {
  const [form, setForm] = useState<ContactFormInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormInput, string>>>({});
  const [hasValidated, setHasValidated] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const t = CONTACT_COPY[lang];

  useEffect(() => {
    if (hasValidated) {
      setErrors(validateContactForm(form, lang).errors);
    }
  }, [lang, hasValidated, form]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setHasValidated(true);
    setSubmitError('');
    const result = validateContactForm(form, lang);
    setErrors(result.errors);
    if (!result.valid) {
      setSubmitted(false);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, lang }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        errors?: Partial<Record<keyof ContactFormInput, string>>;
      };

      if (!res.ok) {
        setSubmitted(false);
        if (payload.errors) {
          setErrors(payload.errors);
        }
        setSubmitError(payload.error || t.genericError);
        return;
      }

      setSubmitted(true);
      setHasValidated(false);
      setForm(INITIAL_FORM);
    } catch {
      setSubmitted(false);
      setSubmitError(t.genericError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="contact-page">
      <div className="case-glow" aria-hidden="true" />

      <section className="contact-intro section-pad">
        <p className="eyebrow">{t.eyebrow}</p>
        <div className="contact-intro-row">
          <h1>
            {t.lead} <br />
            <em>{t.accent}</em>
          </h1>
          <div className="contact-intro-copy">
            <p>{t.intro}</p>
          </div>
        </div>
      </section>

      <section className="contact-details section-pad">
        <form className="contact-form" onSubmit={handleSubmit} noValidate>
          <p className="contact-form-note">{t.note}</p>

          <div className="contact-form-row">
            <div className="contact-field">
              <label htmlFor="contact-first-name">{t.firstName}</label>
              <input
                id="contact-first-name"
                type="text"
                value={form.firstName}
                aria-invalid={Boolean(errors.firstName)}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              />
              {errors.firstName && (
                <span className="contact-field-error">{errors.firstName}</span>
              )}
            </div>

            <div className="contact-field">
              <label htmlFor="contact-last-name">{t.lastName}</label>
              <input
                id="contact-last-name"
                type="text"
                value={form.lastName}
                aria-invalid={Boolean(errors.lastName)}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              />
              {errors.lastName && (
                <span className="contact-field-error">{errors.lastName}</span>
              )}
            </div>
          </div>

          <div className="contact-field">
            <label htmlFor="contact-company">{t.company}</label>
            <input
              id="contact-company"
              type="text"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
            />
          </div>

          <div className="contact-field">
            <label htmlFor="contact-email">{t.email}</label>
            <input
              id="contact-email"
              type="email"
              value={form.email}
              aria-invalid={Boolean(errors.email)}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            {errors.email && (
              <span className="contact-field-error">{errors.email}</span>
            )}
          </div>

          <div className="contact-field">
            <label htmlFor="contact-interest">{t.interest}</label>
            <select
              id="contact-interest"
              value={form.interest}
              aria-invalid={Boolean(errors.interest)}
              onChange={(e) => setForm({ ...form, interest: e.target.value })}
            >
              <option value="">{t.interestSelect}</option>
              <option value="UI/UX & Visual Design">{t.optUiUx}</option>
              <option value="Web & Software Development">{t.optWeb}</option>
              <option value="Desktop Application (Electron)">{t.optDesktop}</option>
              <option value="Creative Direction & Branding">{t.optBrand}</option>
            </select>
            {errors.interest && (
              <span className="contact-field-error">{errors.interest}</span>
            )}
          </div>

          <div className="contact-field">
            <label htmlFor="contact-message">{t.message}</label>
            <textarea
              id="contact-message"
              value={form.message}
              placeholder={t.placeholder}
              aria-invalid={Boolean(errors.message)}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
            {errors.message && (
              <span className="contact-field-error">{errors.message}</span>
            )}
          </div>

          <div className="contact-honeypot" aria-hidden="true">
            <label htmlFor="contact-hp">Leave this field empty</label>
            <input
              id="contact-hp"
              type="text"
              tabIndex={-1}
              value={form.honeypot}
              onChange={(e) => setForm({ ...form, honeypot: e.target.value })}
            />
          </div>

          <div className="contact-field">
            <label className="contact-consent">
              <input
                type="checkbox"
                checked={form.consent}
                aria-invalid={Boolean(errors.consent)}
                onChange={(e) => setForm({ ...form, consent: e.target.checked })}
              />
              <span>
                {t.consentLead}
                <a
                  href="/legal#privacy"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/legal#privacy');
                  }}
                >
                  {t.privacyLink}
                </a>
                . *
              </span>
            </label>
            {errors.consent && (
              <span className="contact-field-error">{errors.consent}</span>
            )}
          </div>

          <div className="contact-form-submit">
            <button type="submit" disabled={submitting} className="button button-blue">
              <RollText text={submitting ? t.submitting : t.submit} />
            </button>

            {submitted && (
              <p role="status" className="contact-form-status is-success">
                {t.success}
              </p>
            )}

            {submitError && (
              <p role="alert" className="contact-form-status is-error">
                {submitError}
              </p>
            )}
          </div>
        </form>

        <div className="contact-other">
          <div>
            <h2 className="eyebrow">{t.emailHeading}</h2>
            <a href={`mailto:${BRAND_PROFILE.email}`} className="contact-email">
              <span>{BRAND_PROFILE.email}</span>
              <ArrowUpRight className="arrow-icon" />
            </a>
          </div>

          <div className="contact-location">
            <h2 className="eyebrow">{t.locationLabel}</h2>
            <p>{BRAND_PROFILE.location[lang]}</p>
          </div>

          <div>
            <h2 className="eyebrow">{t.organizationLabel}</h2>
            <div className="flex flex-col gap-2">
              <a
                href={BRAND_PROFILE.organizationUrl}
                target="_blank"
                rel="noreferrer"
                className="contact-email text-lg"
              >
                <span>{BRAND_PROFILE.organization}</span>
                <ArrowUpRight className="arrow-icon" />
              </a>
              <a
                href={BRAND_PROFILE.organizationInstagramUrl}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-[#afb1b6] hover:text-[#17c1fe] transition-colors"
              >
                Instagram · @{BRAND_PROFILE.organizationInstagramHandle}
              </a>
            </div>
          </div>

          <div>
            <h2 className="eyebrow">{t.elsewhere}</h2>
            <div className="contact-socials">
              <a
                href={BRAND_PROFILE.instagramUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`Instagram @${BRAND_PROFILE.instagramHandle}`}
              >
                <InstagramIcon />
              </a>
              <a
                href={BRAND_PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`GitHub ${BRAND_PROFILE.githubHandle}`}
              >
                <GitHubIcon />
              </a>
              <a
                href={BRAND_PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`LinkedIn ${BRAND_PROFILE.linkedinHandle}`}
              >
                <LinkedInIcon />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
