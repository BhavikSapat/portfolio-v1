import React, { useCallback, useEffect, useState } from 'react';
import type { Language } from '../data/portfolioData';
import {
  AVATAR_PRESETS,
  getDefaultAvatarForCategory,
  resolveCommentAvatarSrc,
} from '../data/avatarCatalog';
import {
  AVATAR_CATEGORY_OPTIONS,
  VISITOR_EMOJI_OPTIONS,
  validateAdminCommentInput,
  type AdminCommentInput,
  type AvatarCategory,
  type PortfolioComment,
} from '../utils/commentsLogic';
import { RollText } from '../components/RollText';

interface AdminPageProps {
  lang: Language;
  onNavigate: (path: string) => void;
}

type AuthSource = 'env' | 'claimed' | 'unclaimed';

interface AdminStatusResponse {
  source: AuthSource;
  authenticated: boolean;
}

const INITIAL_COMMENT_FORM: AdminCommentInput = {
  name: '',
  message: '',
  emoji: '',
  avatarCategory: 'male-developer',
  avatarId: 'man-simple',
  enabled: true,
};

export const AdminPage: React.FC<AdminPageProps> = ({ lang, onNavigate }) => {
  const [authLoading, setAuthLoading] = useState(true);
  const [authSource, setAuthSource] = useState<AuthSource>('unclaimed');
  const [token, setToken] = useState<string>('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [comments, setComments] = useState<PortfolioComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [form, setForm] = useState<AdminCommentInput>(INITIAL_COMMENT_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [actionStatus, setActionStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const fetchStatus = useCallback(async (currentToken: string) => {
    setAuthLoading(true);
    try {
      const headers: Record<string, string> = {};
      if (currentToken) headers.Authorization = `Bearer ${currentToken}`;
      const res = await fetch('/api/admin/status', { headers, cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as AdminStatusResponse;
      setAuthSource(data.source);
      if (!data.authenticated && currentToken) {
        setToken('');
      }
    } catch {
      setAuthError('Unable to reach admin verification service.');
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const fetchAdminComments = useCallback(async (activeToken: string) => {
    if (!activeToken) return;
    setCommentsLoading(true);
    try {
      const res = await fetch('/api/admin/comments', {
        headers: { Authorization: `Bearer ${activeToken}` },
        cache: 'no-store',
      });
      if (res.status === 401) {
        setToken('');
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as { comments?: PortfolioComment[] };
      if (Array.isArray(data.comments)) {
        setComments(data.comments);
      }
    } finally {
      setCommentsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStatus(token);
  }, [fetchStatus, token]);

  useEffect(() => {
    if (token) {
      void fetchAdminComments(token);
    }
  }, [token, fetchAdminComments]);

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, confirmPassword }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        token?: string;
        source?: AuthSource;
        error?: string;
      };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Could not claim initial password.');
        return;
      }
      setToken(data.token);
      setAuthSource(data.source ?? 'claimed');
      setPassword('');
      setConfirmPassword('');
    } catch {
      setAuthError('Network error while setting admin password.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        token?: string;
        source?: AuthSource;
        error?: string;
      };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Invalid password.');
        return;
      }
      setToken(data.token);
      if (data.source) setAuthSource(data.source);
      setPassword('');
    } catch {
      setAuthError('Network error while verifying password.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleCategoryChange = (category: AvatarCategory) => {
    const defaultAvatar = getDefaultAvatarForCategory(category);
    setForm((prev) => ({
      ...prev,
      avatarCategory: category,
      avatarId: defaultAvatar.id,
    }));
  };

  const resetForm = () => {
    setForm(INITIAL_COMMENT_FORM);
    setEditingId(null);
    setFormErrors({});
  };

  const handleSaveComment = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionStatus(null);
    const validation = validateAdminCommentInput(form);
    if (!validation.valid) {
      setFormErrors(validation.errors as Record<string, string>);
      return;
    }
    setFormErrors({});
    setSaving(true);

    try {
      const url = editingId ? `/api/admin/comments/${editingId}` : '/api/admin/comments';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(validation.sanitized),
      });

      if (res.status === 401) {
        setToken('');
        return;
      }

      const data = (await res.json().catch(() => ({}))) as {
        comment?: PortfolioComment;
        error?: string;
      };
      if (!res.ok || !data.comment) {
        setActionStatus({ type: 'error', text: data.error || 'Failed to save comment.' });
        return;
      }

      if (editingId) {
        setComments((prev) => prev.map((c) => (c.id === editingId ? data.comment! : c)));
        setActionStatus({ type: 'success', text: 'Comment updated.' });
      } else {
        setComments((prev) => [data.comment!, ...prev]);
        setActionStatus({ type: 'success', text: 'Comment added.' });
      }
      resetForm();
    } catch {
      setActionStatus({ type: 'error', text: 'Network error while saving comment.' });
    } finally {
      setSaving(false);
    }
  };

  const handleStartEdit = (comment: PortfolioComment) => {
    setEditingId(comment.id);
    setForm({
      name: comment.name,
      message: comment.message,
      emoji: comment.emoji,
      avatarCategory: comment.avatarCategory,
      avatarId: comment.avatarId,
      enabled: comment.enabled,
    });
    setFormErrors({});
    setActionStatus(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTogglePublic = async (comment: PortfolioComment) => {
    setActionStatus(null);
    try {
      const res = await fetch(`/api/admin/comments/${comment.id}/toggle`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ enabled: !comment.enabled }),
      });
      if (res.status === 401) {
        setToken('');
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { comment?: PortfolioComment };
      if (res.ok && data.comment) {
        setComments((prev) => prev.map((c) => (c.id === comment.id ? data.comment! : c)));
      }
    } catch {
      setActionStatus({ type: 'error', text: 'Failed to update comment visibility.' });
    }
  };

  const handleDelete = async (id: string) => {
    setActionStatus(null);
    try {
      const res = await fetch(`/api/admin/comments/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setToken('');
        return;
      }
      if (res.ok) {
        setComments((prev) => prev.filter((c) => c.id !== id));
        setPendingDeleteId(null);
        if (editingId === id) resetForm();
        setActionStatus({ type: 'success', text: 'Comment deleted.' });
      }
    } catch {
      setActionStatus({ type: 'error', text: 'Failed to delete comment.' });
    }
  };

  const categoryLabelMap: Record<AvatarCategory, string> = {
    'male-developer': 'Male Developer',
    'female-developer': 'Female Developer',
    incognito: 'Unknown / Incognito',
  };

  return (
    <div className="admin-page">
      <div className="case-glow" aria-hidden="true" />

      <section className="contact-intro section-pad">
        <a
          href="/"
          className="back-link"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
        >
          ← {lang === 'es' ? 'Volver al inicio' : 'Back to portfolio'}
        </a>
        <p className="eyebrow">Private Console · /secretehai</p>
        <div className="contact-intro-row">
          <h1>
            Homepage <br />
            <em>Comments.</em>
          </h1>
          <div className="contact-intro-copy">
            <p>
              Curate approved visitor reviews copied from Telegram. Only comments manually added and
              marked public appear on the homepage.
            </p>
          </div>
        </div>
      </section>

      <section className="admin-workspace section-pad">
        {authLoading ? (
          <p className="text-[#afb1b6]">Checking admin session...</p>
        ) : !token ? (
          <div className="admin-auth-box">
            {authSource === 'unclaimed' ? (
              <form className="contact-form admin-auth-form" onSubmit={handleClaim} noValidate>
                <p className="eyebrow text-[#17c1fe]">First-Run Setup</p>
                <h2 className="admin-section-title">Set Initial Admin Password</h2>
                <p className="contact-form-note">
                  Set your initial console password (for example, your configured passcode) to lock
                  and protect comment management, or set ADMIN_PASSWORD in server secrets.
                </p>

                <div className="contact-field">
                  <label htmlFor="admin-claim-password">Initial password</label>
                  <input
                    id="admin-claim-password"
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="contact-field">
                  <label htmlFor="admin-claim-confirm">Confirm password</label>
                  <input
                    id="admin-claim-confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>

                {authError && (
                  <p role="alert" className="contact-form-status is-error">
                    {authError}
                  </p>
                )}

                <button type="submit" disabled={authSubmitting} className="button button-blue">
                  <RollText text={authSubmitting ? 'Saving...' : 'Save & Unlock'} />
                </button>
              </form>
            ) : (
              <form className="contact-form admin-auth-form" onSubmit={handleLogin} noValidate>
                <p className="eyebrow text-[#17c1fe]">Restricted Access</p>
                <h2 className="admin-section-title">Admin Sign In</h2>
                <p className="contact-form-note">
                  Enter the admin password to manage homepage comments and public visibility.
                </p>

                <div className="contact-field">
                  <label htmlFor="admin-login-password">Admin password</label>
                  <input
                    id="admin-login-password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                {authError && (
                  <p role="alert" className="contact-form-status is-error">
                    {authError}
                  </p>
                )}

                <button type="submit" disabled={authSubmitting} className="button button-blue">
                  <RollText text={authSubmitting ? 'Verifying...' : 'Unlock Console'} />
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="admin-grid">
            {/* Left column: Add / Edit Comment Form */}
            <div className="admin-editor-col">
              <div className="admin-toolbar">
                <div>
                  <p className="eyebrow text-[#17c1fe]">
                    {editingId ? 'Editing Comment' : 'Manual Entry'}
                  </p>
                  <h2 className="admin-section-title">
                    {editingId ? 'Update Comment' : 'Add Homepage Comment'}
                  </h2>
                </div>
                <button
                  type="button"
                  className="button"
                  onClick={() => {
                    setToken('');
                    resetForm();
                  }}
                >
                  Lock Console
                </button>
              </div>

              <form className="contact-form admin-form" onSubmit={handleSaveComment} noValidate>
                <div className="contact-field">
                  <label htmlFor="admin-comment-name">Visitor name *</label>
                  <input
                    id="admin-comment-name"
                    type="text"
                    maxLength={80}
                    placeholder="e.g. Aarav Mehta or Anonymous"
                    value={form.name}
                    aria-invalid={Boolean(formErrors.name)}
                    onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  />
                  {formErrors.name && <span className="contact-field-error">{formErrors.name}</span>}
                </div>

                <div className="contact-field">
                  <label htmlFor="admin-comment-message">Comment message *</label>
                  <textarea
                    id="admin-comment-message"
                    rows={4}
                    maxLength={500}
                    placeholder="Paste or refine the visitor's message from Telegram..."
                    value={form.message}
                    aria-invalid={Boolean(formErrors.message)}
                    onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
                  />
                  {formErrors.message && (
                    <span className="contact-field-error">{formErrors.message}</span>
                  )}
                </div>

                <div className="contact-field">
                  <div className="admin-field-header">
                    <label htmlFor="admin-comment-emoji">Emoji (optional)</label>
                    {form.emoji && (
                      <button
                        type="button"
                        className="hero-note-emoji-clear"
                        onClick={() => setForm((prev) => ({ ...prev, emoji: '' }))}
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <div className="admin-emoji-controls">
                    <input
                      id="admin-comment-emoji"
                      type="text"
                      maxLength={16}
                      placeholder="✨"
                      value={form.emoji}
                      onChange={(e) => setForm((prev) => ({ ...prev, emoji: e.target.value }))}
                    />
                    <div className="hero-note-emoji-row">
                      {VISITOR_EMOJI_OPTIONS.map((em) => (
                        <button
                          key={em}
                          type="button"
                          className={`hero-note-emoji-btn ${form.emoji === em ? 'is-selected' : ''}`}
                          aria-label={`Select emoji ${em}`}
                          aria-pressed={form.emoji === em}
                          onClick={() =>
                            setForm((prev) => ({ ...prev, emoji: prev.emoji === em ? '' : em }))
                          }
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="contact-field">
                  <label htmlFor="admin-avatar-category">Avatar category *</label>
                  <select
                    id="admin-avatar-category"
                    value={form.avatarCategory}
                    onChange={(e) => handleCategoryChange(e.target.value as AvatarCategory)}
                  >
                    {AVATAR_CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="contact-field">
                  <span className="admin-field-label">Select avatar image (5 presets)</span>
                  <div className="admin-avatar-grid" role="radiogroup" aria-label="Avatar image presets">
                    {AVATAR_PRESETS.map((preset) => {
                      const isSelected = form.avatarId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          className={`admin-avatar-option ${isSelected ? 'is-selected' : ''}`}
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              avatarCategory: preset.category,
                              avatarId: preset.id,
                            }))
                          }
                        >
                          <img src={preset.src} alt={preset.label} />
                          <span>{preset.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="contact-consent">
                  <input
                    type="checkbox"
                    checked={form.enabled}
                    onChange={(e) => setForm((prev) => ({ ...prev, enabled: e.target.checked }))}
                  />
                  <span>Display publicly on homepage</span>
                </label>

                <div className="admin-form-actions">
                  <button type="submit" disabled={saving} className="button button-blue">
                    <RollText
                      text={saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Comment'}
                    />
                  </button>
                  {editingId && (
                    <button type="button" className="button" onClick={resetForm}>
                      Cancel Edit
                    </button>
                  )}
                </div>

                {actionStatus && (
                  <p
                    role={actionStatus.type === 'error' ? 'alert' : 'status'}
                    className={`contact-form-status ${actionStatus.type === 'error' ? 'is-error' : 'is-success'}`}
                  >
                    {actionStatus.text}
                  </p>
                )}
              </form>
            </div>

            {/* Right column: Managed Comments List */}
            <div className="admin-list-col">
              <div className="admin-list-head">
                <div>
                  <p className="eyebrow">Stored Comments</p>
                  <h2 className="admin-section-title">
                    {comments.filter((c) => c.enabled).length} Public · {comments.length} Total
                  </h2>
                </div>
              </div>

              {commentsLoading ? (
                <p className="text-[#afb1b6]">Loading comments...</p>
              ) : comments.length === 0 ? (
                <div className="admin-empty-box">
                  <p>
                    No comments added yet. Copy a submitted note from Telegram and add it using the
                    form to publish it on the homepage.
                  </p>
                </div>
              ) : (
                <ul className="admin-comment-list">
                  {comments.map((item) => {
                    const avatarSrc = resolveCommentAvatarSrc(
                      item.avatarId,
                      item.avatarCategory
                    );
                    const isDeleting = pendingDeleteId === item.id;
                    return (
                      <li
                        key={item.id}
                        className={`admin-comment-card ${item.enabled ? 'is-enabled' : 'is-hidden'}`}
                      >
                        <div className="admin-comment-top">
                          <div className="admin-comment-author">
                            <img src={avatarSrc} alt={item.name} className="admin-comment-avatar" />
                            <div>
                              <div className="admin-comment-name-row">
                                <strong>{item.name}</strong>
                                {item.emoji && <span>{item.emoji}</span>}
                              </div>
                              <span className="eyebrow">
                                {categoryLabelMap[item.avatarCategory]}
                              </span>
                            </div>
                          </div>

                          <span
                            className={`admin-visibility-badge ${item.enabled ? 'is-public' : 'is-draft'}`}
                          >
                            {item.enabled ? 'Public' : 'Hidden'}
                          </span>
                        </div>

                        <p className="admin-comment-message">{item.message}</p>

                        <div className="admin-comment-actions">
                          <button
                            type="button"
                            className="admin-action-btn"
                            aria-label={`${item.enabled ? 'Hide comment from' : 'Show comment from'} ${item.name}`}
                            onClick={() => void handleTogglePublic(item)}
                          >
                            {item.enabled ? 'Hide from Homepage' : 'Show on Homepage'}
                          </button>

                          <button
                            type="button"
                            className="admin-action-btn"
                            aria-label={`Edit comment from ${item.name}`}
                            onClick={() => handleStartEdit(item)}
                          >
                            Edit
                          </button>

                          {!isDeleting ? (
                            <button
                              type="button"
                              className="admin-action-btn is-danger"
                              aria-label={`Delete comment from ${item.name}`}
                              onClick={() => setPendingDeleteId(item.id)}
                            >
                              Delete
                            </button>
                          ) : (
                            <div className="admin-delete-confirm">
                              <button
                                type="button"
                                className="admin-action-btn is-danger"
                                onClick={() => void handleDelete(item.id)}
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                className="admin-action-btn"
                                onClick={() => setPendingDeleteId(null)}
                              >
                                Cancel
                              </button>
                            </div>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
