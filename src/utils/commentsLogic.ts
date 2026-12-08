import type { Language } from './portfolioLogic';

export type AvatarCategory = 'male-developer' | 'female-developer' | 'incognito';

export interface AvatarPreset {
  id: string;
  category: AvatarCategory;
  label: string;
  src: string;
}

export interface PortfolioComment {
  id: string;
  name: string;
  message: string;
  emoji: string;
  avatarCategory: AvatarCategory;
  avatarId: string;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VisitorSubmissionInput {
  anonymous: boolean;
  name: string;
  message: string;
  emoji: string;
  honeypot?: string;
}

export interface VisitorSubmissionValidation {
  valid: boolean;
  errors: Partial<Record<'name' | 'message' | 'emoji', string>>;
  sanitized: {
    anonymous: boolean;
    name: string;
    message: string;
    emoji: string;
  };
}

export interface AdminCommentInput {
  name: string;
  message: string;
  emoji: string;
  avatarCategory: AvatarCategory;
  avatarId: string;
  enabled: boolean;
}

export interface AdminCommentValidation {
  valid: boolean;
  errors: Partial<Record<'name' | 'message' | 'emoji' | 'avatarCategory', string>>;
  sanitized: AdminCommentInput;
}

export const AVATAR_CATEGORY_OPTIONS: {
  value: AvatarCategory;
  label: string;
}[] = [
  { value: 'male-developer', label: 'Male Developer' },
  { value: 'female-developer', label: 'Female Developer' },
  { value: 'incognito', label: 'Unknown / Incognito' },
];

export const VISITOR_EMOJI_OPTIONS = ['✨', '🚀', '🔥', '💻', '🎨', '👏'];

export function isValidAvatarCategory(value: unknown): value is AvatarCategory {
  return value === 'male-developer' || value === 'female-developer' || value === 'incognito';
}

export function isSafeAvatarUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/assets/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getVisibleCommentWindow<T extends { enabled: boolean }>(
  comments: T[],
  rotationStep: number,
  maxVisible = 2
): T[] {
  const enabled = comments.filter((c) => c.enabled);
  if (enabled.length === 0 || maxVisible <= 0) return [];
  if (enabled.length <= maxVisible) return enabled;

  const total = enabled.length;
  const safeStep = ((Math.floor(rotationStep) % total) + total) % total;
  const startIndex = (safeStep * maxVisible) % total;
  const result: T[] = [];
  for (let i = 0; i < maxVisible; i++) {
    result.push(enabled[(startIndex + i) % total]);
  }
  return result;
}

export function getRotationPageCount(enabledCount: number, maxVisible = 2): number {
  if (enabledCount <= 0 || maxVisible <= 0) return 0;
  return Math.ceil(enabledCount / maxVisible);
}

export function getSlidingCommentWindow<T extends { enabled: boolean }>(
  comments: T[],
  rotationStep: number,
  maxVisible = 2
): T[] {
  const enabled = comments.filter((c) => c.enabled);
  if (enabled.length === 0 || maxVisible <= 0) return [];
  if (enabled.length <= maxVisible) return enabled;

  const total = enabled.length;
  const startIndex = ((Math.floor(rotationStep) % total) + total) % total;
  const result: T[] = [];
  for (let i = 0; i < maxVisible; i++) {
    result.push(enabled[(startIndex + i) % total]);
  }
  return result;
}

export function getSlidingStepCount(enabledCount: number): number {
  if (enabledCount <= 0) return 0;
  return enabledCount;
}

export interface CommentQueueEntry<T> {
  comment: T;
  absIndex: number;
  pos: number;
}

export function getCommentQueueWindow<T extends { enabled: boolean }>(
  comments: T[],
  queueIndex: number,
  visibleCount = 2
): CommentQueueEntry<T>[] {
  const enabled = comments.filter((c) => c.enabled);
  const total = enabled.length;
  if (total === 0 || visibleCount <= 0) return [];

  if (total <= visibleCount) {
    return enabled.map((comment, idx) => ({
      comment,
      absIndex: idx,
      pos: idx,
    }));
  }

  const safeQueueIndex = Math.max(0, Math.floor(queueIndex));
  const startAbs = Math.max(0, safeQueueIndex - 1);
  const endAbs = safeQueueIndex + visibleCount;
  const entries: CommentQueueEntry<T>[] = [];

  for (let absIndex = startAbs; absIndex <= endAbs; absIndex++) {
    const comment = enabled[((absIndex % total) + total) % total];
    entries.push({
      comment,
      absIndex,
      pos: absIndex - safeQueueIndex,
    });
  }

  return entries;
}

const VISITOR_VALIDATION_COPY: Record<
  Language,
  {
    nameRequired: string;
    nameTooLong: string;
    messageRequired: string;
    messageTooLong: string;
    emojiTooLong: string;
  }
> = {
  en: {
    nameRequired: 'Please enter your name or choose Submit anonymously.',
    nameTooLong: 'Name must be 80 characters or fewer.',
    messageRequired: 'Please write at least 3 characters in your message.',
    messageTooLong: 'Message must be 500 characters or fewer.',
    emojiTooLong: 'Please pick a single emoji.',
  },
  es: {
    nameRequired: 'Introduce tu nombre o elige Enviar de forma anónima.',
    nameTooLong: 'El nombre debe tener 80 caracteres o menos.',
    messageRequired: 'Escribe al menos 3 caracteres en tu mensaje.',
    messageTooLong: 'El mensaje debe tener 500 caracteres o menos.',
    emojiTooLong: 'Elige un solo emoji.',
  },
};

export function validateVisitorSubmission(
  input: VisitorSubmissionInput,
  lang: Language = 'en'
): VisitorSubmissionValidation {
  const copy = VISITOR_VALIDATION_COPY[lang] ?? VISITOR_VALIDATION_COPY.en;
  const errors: Partial<Record<'name' | 'message' | 'emoji', string>> = {};

  if (input.honeypot && input.honeypot.trim().length > 0) {
    errors.message = copy.messageRequired;
    return {
      valid: false,
      errors,
      sanitized: { anonymous: Boolean(input.anonymous), name: '', message: '', emoji: '' },
    };
  }

  const anonymous = Boolean(input.anonymous);
  const rawName = typeof input.name === 'string' ? input.name.trim() : '';
  const name = anonymous ? 'Anonymous' : rawName;
  const message = typeof input.message === 'string' ? input.message.trim() : '';
  const emoji = typeof input.emoji === 'string' ? input.emoji.trim() : '';

  if (!anonymous && name.length === 0) {
    errors.name = copy.nameRequired;
  } else if (!anonymous && name.length > 80) {
    errors.name = copy.nameTooLong;
  }

  if (message.length < 3) {
    errors.message = copy.messageRequired;
  } else if (message.length > 500) {
    errors.message = copy.messageTooLong;
  }

  if (emoji.length > 16) {
    errors.emoji = copy.emojiTooLong;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      anonymous,
      name,
      message,
      emoji,
    },
  };
}

export function validateAdminCommentInput(input: AdminCommentInput): AdminCommentValidation {
  const errors: AdminCommentValidation['errors'] = {};

  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const message = typeof input.message === 'string' ? input.message.trim() : '';
  const emoji = typeof input.emoji === 'string' ? input.emoji.trim() : '';
  const avatarCategory = isValidAvatarCategory(input.avatarCategory)
    ? input.avatarCategory
    : 'incognito';
  const avatarId = typeof input.avatarId === 'string' && input.avatarId.trim()
    ? input.avatarId.trim().slice(0, 64)
    : 'unknown';

  if (name.length < 1 || name.length > 80) {
    errors.name = 'Name must be between 1 and 80 characters.';
  }
  if (message.length < 3 || message.length > 500) {
    errors.message = 'Message must be between 3 and 500 characters.';
  }
  if (emoji.length > 16) {
    errors.emoji = 'Emoji must be 16 characters or fewer.';
  }
  if (!isValidAvatarCategory(input.avatarCategory)) {
    errors.avatarCategory = 'Invalid avatar category.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      name,
      message,
      emoji,
      avatarCategory,
      avatarId,
      enabled: Boolean(input.enabled),
    },
  };
}

export function formatTelegramCommentMessage(input: {
  anonymous: boolean;
  name: string;
  message: string;
  emoji?: string;
}): string {
  const senderLine = input.anonymous
    ? 'Visitor: Anonymous'
    : `Visitor: ${input.name.trim() || 'Named Visitor'} (Named)`;
  const emojiLine = `Emoji: ${input.emoji && input.emoji.trim() ? input.emoji.trim() : 'None'}`;
  const body = input.message.trim();

  return [
    'New Portfolio Comment Submission',
    '',
    senderLine,
    emojiLine,
    '',
    'Message:',
    body,
  ].join('\n');
}
