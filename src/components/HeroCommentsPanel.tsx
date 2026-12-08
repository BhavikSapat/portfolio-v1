import React, { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Language } from '../data/portfolioData';
import { resolveCommentAvatarSrc } from '../data/avatarCatalog';
import {
  VISITOR_EMOJI_OPTIONS,
  getCommentQueueWindow,
  getSlidingStepCount,
  validateVisitorSubmission,
  type PortfolioComment,
  type VisitorSubmissionInput,
} from '../utils/commentsLogic';
import { RollText } from './RollText';

const ROTATION_INTERVAL_MS = 2500;
const VISIBLE_COMMENTS_COUNT = 3;
const QUEUE_ITEM_GAP_PX = 8;
const FALLBACK_ITEM_HEIGHT_PX = 52;

interface HeroCommentsPanelProps {
  lang: Language;
  interactive: boolean;
  opacity: number;
  blurPx: number;
  variant?: 'hero-rail' | 'mobile-flow';
}

const COMMENTS_COPY: Record<
  Language,
  {
    eyebrow: string;
    leaveNote: string;
    closeForm: string;
    anonymousLabel: string;
    nameLabel: string;
    namePlaceholder: string;
    emojiLabel: string;
    emojiClear: string;
    messageLabel: string;
    messagePlaceholder: string;
    submit: string;
    submitting: string;
    success: string;
    genericError: string;
  }
> = {
  en: {
    eyebrow: 'Visitor Notes',
    leaveNote: 'Leave a note',
    closeForm: 'Close',
    anonymousLabel: 'Submit anonymously',
    nameLabel: 'Your name',
    namePlaceholder: 'Alex Rivera',
    emojiLabel: 'Optional emoji',
    emojiClear: 'Clear',
    messageLabel: 'Message',
    messagePlaceholder: 'Share a quick thought or feedback...',
    submit: 'Send note',
    submitting: 'Sending...',
    success: 'Thank you! Your note was sent for review.',
    genericError: 'Unable to send your note right now. Please try again.',
  },
  es: {
    eyebrow: 'Notas de Visitantes',
    leaveNote: 'Dejar una nota',
    closeForm: 'Cerrar',
    anonymousLabel: 'Enviar de forma anónima',
    nameLabel: 'Tu nombre',
    namePlaceholder: 'Alex Rivera',
    emojiLabel: 'Emoji opcional',
    emojiClear: 'Quitar',
    messageLabel: 'Mensaje',
    messagePlaceholder: 'Comparte una opinión o comentario...',
    submit: 'Enviar nota',
    submitting: 'Enviando...',
    success: '¡Gracias! Tu nota fue enviada para revisión.',
    genericError: 'No se pudo enviar tu nota en este momento. Inténtalo de nuevo.',
  },
};

const INITIAL_SUBMISSION: VisitorSubmissionInput = {
  anonymous: false,
  name: '',
  message: '',
  emoji: '',
  honeypot: '',
};

export const HeroCommentsPanel: React.FC<HeroCommentsPanelProps> = memo(({
  lang,
  interactive,
  opacity,
  blurPx,
  variant = 'hero-rail',
}) => {
  const t = COMMENTS_COPY[lang];
  const [comments, setComments] = useState<PortfolioComment[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [queueIndex, setQueueIndex] = useState(0);
  const [transitionsEnabled, setTransitionsEnabled] = useState(false);
  const [measuredVersion, setMeasuredVersion] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  const [form, setForm] = useState<VisitorSubmissionInput>(INITIAL_SUBMISSION);
  const [errors, setErrors] = useState<Partial<Record<'name' | 'message' | 'emoji', string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const itemElsRef = useRef<Map<number, HTMLLIElement>>(new Map());
  const heightsRef = useRef<Map<number, number>>(new Map());

  const fetchComments = useCallback(async () => {
    try {
      const res = await fetch('/api/comments', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { comments?: PortfolioComment[] };
      if (Array.isArray(data.comments)) {
        setComments(data.comments.filter((c) => c.enabled));
      }
    } catch {
      // Silently preserve existing state on transient error
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    void fetchComments();
  }, [fetchComments]);

  const enabledComments = comments.filter((c) => c.enabled);
  const enabledSignature = enabledComments.map((c) => c.id).join('|');

  useEffect(() => {
    setQueueIndex(0);
    heightsRef.current.clear();
    setTransitionsEnabled(false);
  }, [enabledSignature]);

  // Preload avatar images so queued items never stutter on decode
  useEffect(() => {
    for (const comment of enabledComments) {
      const img = new Image();
      img.src = resolveCommentAvatarSrc(comment.avatarId, comment.avatarCategory);
    }
  }, [enabledComments]);

  const isQueueMode = enabledComments.length > VISIBLE_COMMENTS_COUNT;
  const stepCount = getSlidingStepCount(enabledComments.length);
  const queueEntries = getCommentQueueWindow(enabledComments, queueIndex, VISIBLE_COMMENTS_COUNT);

  const hasComments = loaded && queueEntries.length > 0;
  const shouldShowForm = formOpen || (!hasComments && loaded);
  const showCommentsList = hasComments && !(variant === 'hero-rail' && formOpen);

  const rotationActive =
    isQueueMode &&
    !isPaused &&
    !formOpen &&
    !(variant === 'hero-rail' && !interactive);

  useEffect(() => {
    if (!rotationActive) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      setQueueIndex((prev) => prev + 1);
    }, ROTATION_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [rotationActive]);

  useLayoutEffect(() => {
    if (!showCommentsList || !isQueueMode) {
      setTransitionsEnabled(false);
      return;
    }

    let changed = false;
    for (const [absIndex, el] of itemElsRef.current.entries()) {
      const h = el.offsetHeight;
      if (h > 0 && heightsRef.current.get(absIndex) !== h) {
        heightsRef.current.set(absIndex, h);
        changed = true;
      }
    }

    const minKeep = Math.max(0, queueIndex - 2);
    for (const key of heightsRef.current.keys()) {
      if (key < minKeep) {
        heightsRef.current.delete(key);
      }
    }

    if (changed) {
      setMeasuredVersion((v) => v + 1);
    }

    if (!transitionsEnabled) {
      const rafId = window.requestAnimationFrame(() => {
        setTransitionsEnabled(true);
      });
      return () => window.cancelAnimationFrame(rafId);
    }
  }, [showCommentsList, isQueueMode, queueIndex, transitionsEnabled, measuredVersion]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || !showCommentsList || !isQueueMode || typeof ResizeObserver === 'undefined') return;

    const ro = new ResizeObserver(() => {
      let changed = false;
      for (const [absIndex, el] of itemElsRef.current.entries()) {
        const h = el.offsetHeight;
        if (h > 0 && heightsRef.current.get(absIndex) !== h) {
          heightsRef.current.set(absIndex, h);
          changed = true;
        }
      }
      if (changed) {
        setMeasuredVersion((v) => v + 1);
      }
    });
    ro.observe(viewport);
    return () => ro.disconnect();
  }, [showCommentsList, isQueueMode]);

  const activeStep =
    stepCount > 0 ? ((queueIndex % stepCount) + stepCount) % stepCount : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    const validation = validateVisitorSubmission(form, lang);
    setErrors(validation.errors);
    if (!validation.valid) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/comments/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...validation.sanitized,
          honeypot: form.honeypot,
          lang,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        errors?: Partial<Record<'name' | 'message' | 'emoji', string>>;
      };

      if (!res.ok) {
        if (payload.errors) {
          setErrors(payload.errors);
        }
        setStatusMessage({
          type: 'error',
          text: payload.error || t.genericError,
        });
        return;
      }

      setForm(INITIAL_SUBMISSION);
      setErrors({});
      setStatusMessage({ type: 'success', text: t.success });
    } catch {
      setStatusMessage({ type: 'error', text: t.genericError });
    } finally {
      setSubmitting(false);
    }
  };

  const getItemHeight = (absIndex: number) =>
    heightsRef.current.get(absIndex) ?? FALLBACK_ITEM_HEIGHT_PX;

  const queueSlot0Height = getItemHeight(queueIndex);
  const queueSlot1Height = getItemHeight(queueIndex + 1);
  const queueSlot2Height = getItemHeight(queueIndex + 2);
  const queueViewportHeight = isQueueMode
    ? queueSlot0Height +
      QUEUE_ITEM_GAP_PX +
      queueSlot1Height +
      QUEUE_ITEM_GAP_PX +
      queueSlot2Height
    : undefined;

  const rootStyle: React.CSSProperties =
    variant === 'hero-rail'
      ? {
          opacity,
          filter: blurPx > 0.2 ? `blur(${blurPx}px)` : undefined,
          pointerEvents: interactive ? 'auto' : 'none',
        }
      : {};

  return (
    <aside
      className={`hero-notes ${variant === 'mobile-flow' ? 'is-mobile-flow' : 'is-hero-rail'}`}
      aria-label={t.eyebrow}
      aria-hidden={variant === 'hero-rail' ? !interactive : undefined}
      style={rootStyle}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      data-testid={variant === 'hero-rail' ? 'hero-notes-rail' : 'hero-notes-mobile'}
      data-lenis-prevent={variant === 'hero-rail' ? 'true' : undefined}
    >
      <div className="hero-notes-header">
        <span className="eyebrow">{t.eyebrow}</span>
        <div className="hero-notes-header-right">
          {showCommentsList && isQueueMode && (
            <span className="hero-notes-counter" aria-live="polite">
              {String(activeStep + 1).padStart(2, '0')} / {String(stepCount).padStart(2, '0')}
            </span>
          )}
          {hasComments && (
            <button
              type="button"
              className="hero-notes-toggle"
              tabIndex={variant === 'hero-rail' && !interactive ? -1 : 0}
              aria-expanded={formOpen}
              onClick={() => {
                setFormOpen((prev) => !prev);
                setStatusMessage(null);
              }}
            >
              {formOpen ? t.closeForm : t.leaveNote}
            </button>
          )}
        </div>
      </div>

      {showCommentsList && (
        <div ref={viewportRef} className="hero-notes-viewport">
          <ul
            className={`hero-notes-list${isQueueMode ? ' is-queue' : ''}`}
            style={queueViewportHeight !== undefined ? { height: `${queueViewportHeight}px` } : undefined}
            data-testid="homepage-comments-list"
            data-queue-index={queueIndex}
          >
            {queueEntries.map(({ comment, absIndex, pos }) => {
              const avatarSrc = resolveCommentAvatarSrc(
                comment.avatarId,
                comment.avatarCategory
              );

              const isVisible = pos >= 0 && pos < VISIBLE_COMMENTS_COUNT;
              let itemStyle: React.CSSProperties | undefined;

              if (isQueueMode) {
                let y = 0;
                if (pos <= -1) {
                  y = -(getItemHeight(absIndex) + QUEUE_ITEM_GAP_PX);
                } else if (pos === 0) {
                  y = 0;
                } else if (pos === 1) {
                  y = queueSlot0Height + QUEUE_ITEM_GAP_PX;
                } else if (pos === 2) {
                  y =
                    queueSlot0Height +
                    QUEUE_ITEM_GAP_PX +
                    queueSlot1Height +
                    QUEUE_ITEM_GAP_PX;
                } else {
                  y =
                    queueSlot0Height +
                    QUEUE_ITEM_GAP_PX +
                    queueSlot1Height +
                    QUEUE_ITEM_GAP_PX +
                    queueSlot2Height +
                    QUEUE_ITEM_GAP_PX;
                }

                itemStyle = {
                  transform: `translate3d(0, ${y}px, 0)`,
                  opacity: isVisible ? 1 : 0,
                  borderTopColor:
                    pos > 0 && pos < VISIBLE_COMMENTS_COUNT
                      ? 'rgba(255, 255, 255, 0.08)'
                      : 'transparent',
                  pointerEvents: isVisible ? 'auto' : 'none',
                };
              }

              return (
                <li
                  key={absIndex}
                  ref={(el) => {
                    if (el) {
                      itemElsRef.current.set(absIndex, el);
                    } else {
                      itemElsRef.current.delete(absIndex);
                    }
                  }}
                  className={`hero-note-item${
                    isQueueMode
                      ? ` is-queued${transitionsEnabled ? ' is-animated' : ''}`
                      : ''
                  }`}
                  style={itemStyle}
                  aria-hidden={isQueueMode && !isVisible ? true : undefined}
                  data-queue-pos={pos}
                >
                  <img
                    src={avatarSrc}
                    alt={comment.name}
                    className="hero-note-avatar"
                    loading="eager"
                    decoding="async"
                  />
                  <div className="hero-note-body">
                    <div className="hero-note-meta">
                      <strong className="hero-note-name">{comment.name}</strong>
                      {comment.emoji && (
                        <span className="hero-note-emoji" aria-hidden="true">
                          {comment.emoji}
                        </span>
                      )}
                    </div>
                    <p className="hero-note-message">{comment.message}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {shouldShowForm && (
        <form className="hero-note-form" onSubmit={handleSubmit} noValidate>
          <div className="hero-note-honeypot" aria-hidden="true">
            <label htmlFor={`note-hp-${variant}`}>Leave empty</label>
            <input
              id={`note-hp-${variant}`}
              type="text"
              tabIndex={-1}
              value={form.honeypot}
              onChange={(e) => setForm((prev) => ({ ...prev, honeypot: e.target.value }))}
            />
          </div>

          <label className="hero-note-anon">
            <input
              type="checkbox"
              checked={form.anonymous}
              tabIndex={variant === 'hero-rail' && !interactive ? -1 : 0}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  anonymous: e.target.checked,
                  name: e.target.checked ? '' : prev.name,
                }))
              }
            />
            <span>{t.anonymousLabel}</span>
          </label>

          {!form.anonymous && (
            <div className="hero-note-field">
              <label htmlFor={`note-name-${variant}`}>{t.nameLabel}</label>
              <input
                id={`note-name-${variant}`}
                type="text"
                maxLength={80}
                placeholder={t.namePlaceholder}
                value={form.name}
                tabIndex={variant === 'hero-rail' && !interactive ? -1 : 0}
                aria-invalid={Boolean(errors.name)}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              />
              {errors.name && <span className="hero-note-error">{errors.name}</span>}
            </div>
          )}

          <div className="hero-note-field">
            <div className="hero-note-emoji-head">
              <span>{t.emojiLabel}</span>
              {form.emoji && (
                <button
                  type="button"
                  className="hero-note-emoji-clear"
                  tabIndex={variant === 'hero-rail' && !interactive ? -1 : 0}
                  onClick={() => setForm((prev) => ({ ...prev, emoji: '' }))}
                >
                  {t.emojiClear}
                </button>
              )}
            </div>
            <div className="hero-note-emoji-row" role="group" aria-label={t.emojiLabel}>
              {VISITOR_EMOJI_OPTIONS.map((em) => {
                const selected = form.emoji === em;
                return (
                  <button
                    key={em}
                    type="button"
                    className={`hero-note-emoji-btn ${selected ? 'is-selected' : ''}`}
                    aria-label={`Select emoji ${em}`}
                    aria-pressed={selected}
                    tabIndex={variant === 'hero-rail' && !interactive ? -1 : 0}
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        emoji: prev.emoji === em ? '' : em,
                      }))
                    }
                  >
                    {em}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="hero-note-field">
            <label htmlFor={`note-message-${variant}`}>{t.messageLabel}</label>
            <textarea
              id={`note-message-${variant}`}
              rows={2}
              maxLength={500}
              placeholder={t.messagePlaceholder}
              value={form.message}
              tabIndex={variant === 'hero-rail' && !interactive ? -1 : 0}
              aria-invalid={Boolean(errors.message)}
              onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
            />
            {errors.message && <span className="hero-note-error">{errors.message}</span>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            tabIndex={variant === 'hero-rail' && !interactive ? -1 : 0}
            className="button button-blue hero-note-submit"
          >
            <RollText text={submitting ? t.submitting : t.submit} />
          </button>

          {statusMessage && (
            <p
              role={statusMessage.type === 'error' ? 'alert' : 'status'}
              className={`hero-note-status ${statusMessage.type === 'error' ? 'is-error' : 'is-success'}`}
            >
              {statusMessage.text}
            </p>
          )}
        </form>
      )}
    </aside>
  );
});
