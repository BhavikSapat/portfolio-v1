import React, { useState } from 'react';
import { COPY, type Language } from '../data/portfolioData';
import { RollText } from './RollText';

interface CookieNoticeProps {
  lang: Language;
  open: boolean;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

export const CookieNotice: React.FC<CookieNoticeProps> = ({
  lang,
  open,
  onClose,
  onNavigate,
}) => {
  const [customizing, setCustomizing] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const t = COPY[lang].cookies;

  if (!open) return null;

  const saveConsent = (accepted: boolean) => {
    try {
      localStorage.setItem(
        'bs_cookie_consent',
        JSON.stringify({ analytics: accepted, savedAt: Date.now() })
      );
    } catch {
      // Ignore storage failures
    }
    setStatusMessage(t.saved);
    setTimeout(() => {
      onClose();
      setCustomizing(false);
      setStatusMessage('');
    }, 220);
  };

  return (
    <aside
      id="cookie-notice"
      className="cookie-panel"
      aria-label={lang === 'es' ? 'Preferencias de cookies' : 'Cookie settings'}
    >
      <div className="cookie-heading">
        <h2>
          {t.titleLead} <em>{t.titleAccent}</em>
        </h2>
        <button
          type="button"
          className="cookie-close"
          aria-label={lang === 'es' ? 'Cerrar sin guardar' : 'Close without saving'}
          onClick={onClose}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M2 2L12 12M12 2L2 12" />
          </svg>
        </button>
      </div>

      <p>{t.body}</p>

      {customizing && (
        <dl className="cookie-categories">
          <div>
            <dt>
              <strong>{t.essentialTitle}</strong>
              <span>{t.essentialState}</span>
            </dt>
            <dd>{t.essentialDesc}</dd>
          </div>
          <div>
            <dt>
              <label htmlFor="cookie-analytics-checkbox" className="flex items-center justify-between w-full cursor-pointer">
                <strong>{t.analyticsTitle}</strong>
                <input
                  id="cookie-analytics-checkbox"
                  type="checkbox"
                  className="cookie-analytics-toggle"
                  checked={analyticsEnabled}
                  onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                />
              </label>
            </dt>
            <dd>{t.analyticsDesc}</dd>
          </div>
        </dl>
      )}

      <div className="cookie-actions">
        <button
          type="button"
          className="button cookie-secondary"
          onClick={() => saveConsent(false)}
        >
          <RollText text={t.reject} />
        </button>
        <button
          type="button"
          className="button button-blue"
          onClick={() => saveConsent(customizing ? analyticsEnabled : true)}
        >
          <RollText text={customizing ? t.save : t.accept} />
        </button>
        {!customizing && (
          <button
            type="button"
            className="button cookie-secondary cookie-customize"
            onClick={() => setCustomizing(true)}
          >
            <RollText text={t.customize} />
          </button>
        )}
      </div>

      {statusMessage && (
        <div role="status" className="mt-4 text-xs text-[#f5f5f2]">
          {statusMessage}
        </div>
      )}

      <div className="cookie-policy">
        <a
          href="/legal#privacy"
          onClick={(e) => {
            e.preventDefault();
            onClose();
            onNavigate('/legal#privacy');
          }}
        >
          {t.policy}
        </a>
        <span>{t.saved}</span>
      </div>
    </aside>
  );
};
