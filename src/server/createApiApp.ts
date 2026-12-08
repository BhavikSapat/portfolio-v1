import express, { type NextFunction, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  formatTelegramCommentMessage,
  validateAdminCommentInput,
  validateVisitorSubmission,
  type PortfolioComment,
} from '../utils/commentsLogic';
import {
  formatTelegramContactMessage,
  validateContactForm,
} from '../utils/portfolioLogic';

export interface AdminCredential {
  salt: string;
  hash: string;
  claimedAt: string;
}

export interface StoreShape {
  adminCredential: AdminCredential | null;
  comments: PortfolioComment[];
  sessionSecret?: string;
}

export interface StoreAdapter {
  loadStore: () => Promise<StoreShape>;
  saveStore: (nextStore: StoreShape) => Promise<void>;
}

export interface CreateApiAppOptions {
  store: StoreAdapter;
  normalizeNetlifyPath?: boolean;
}

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const FALLBACK_EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

const DEFAULT_SEED_COMMENTS: PortfolioComment[] = [
  {
    id: '540c5713-1106-4c6a-83f4-acf27d5806d4',
    name: 'Talha Khan',
    message: 'Short !',
    emoji: '🔥',
    avatarCategory: 'male-developer',
    avatarId: 'male-2',
    enabled: true,
    createdAt: '2026-12-07T16:22:22.668Z',
    updatedAt: '2026-12-07T16:22:22.668Z',
  },
  {
    id: '812a760d-9150-4b75-a145-fde97c105741',
    name: 'Samiksha',
    message: 'Nice',
    emoji: '✨',
    avatarCategory: 'female-developer',
    avatarId: 'female-2',
    enabled: true,
    createdAt: '2026-12-07T16:19:47.965Z',
    updatedAt: '2026-12-07T16:21:37.633Z',
  },
  {
    id: '1ba8b3ab-f292-48e5-865a-cc015b328af2',
    name: 'UNKNOWN',
    message: 'Nicee',
    emoji: '🔥',
    avatarCategory: 'male-developer',
    avatarId: 'male-2',
    enabled: true,
    createdAt: '2026-12-07T16:12:59.531Z',
    updatedAt: '2026-12-07T16:13:06.196Z',
  },
];

export function normalizeStoreShape(raw: unknown): StoreShape {
  if (!raw || typeof raw !== 'object') {
    return { adminCredential: null, comments: [] };
  }
  const parsed = raw as Partial<StoreShape>;
  const adminCredential =
    parsed.adminCredential &&
    typeof parsed.adminCredential === 'object' &&
    typeof parsed.adminCredential.salt === 'string' &&
    typeof parsed.adminCredential.hash === 'string' &&
    typeof parsed.adminCredential.claimedAt === 'string'
      ? parsed.adminCredential
      : null;

  const sessionSecret =
    typeof parsed.sessionSecret === 'string' && parsed.sessionSecret.length >= 32
      ? parsed.sessionSecret
      : undefined;

  return {
    adminCredential,
    comments: Array.isArray(parsed.comments) ? parsed.comments : [],
    ...(sessionSecret ? { sessionSecret } : {}),
  };
}

export function loadSeedStoreFromDisk(extraPaths: string[] = []): StoreShape {
  const candidates = [
    ...extraPaths,
    path.resolve(process.cwd(), 'data', 'comments-store.json'),
    '/var/task/data/comments-store.json',
  ];

  if (typeof __dirname === 'string' && __dirname.length > 0) {
    candidates.push(
      path.resolve(__dirname, 'data', 'comments-store.json'),
      path.resolve(__dirname, '..', 'data', 'comments-store.json'),
      path.resolve(__dirname, '..', '..', 'data', 'comments-store.json')
    );
  }

  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        const raw = fs.readFileSync(candidate, 'utf8');
        return normalizeStoreShape(JSON.parse(raw));
      }
    } catch {
      // Try next candidate path
    }
  }

  return {
    adminCredential: null,
    comments: structuredClone(DEFAULT_SEED_COMMENTS),
  };
}

export function normalizeNetlifyApiUrl(rawUrl: string): string {
  const qIndex = rawUrl.indexOf('?');
  const pathname = qIndex >= 0 ? rawUrl.slice(0, qIndex) : rawUrl;
  const search = qIndex >= 0 ? rawUrl.slice(qIndex) : '';

  const netlifyPrefix = '/.netlify/functions/api';
  let normalizedPath = pathname;

  if (pathname === netlifyPrefix || pathname === `${netlifyPrefix}/`) {
    normalizedPath = '/api';
  } else if (pathname.startsWith(`${netlifyPrefix}/`)) {
    normalizedPath = `/api${pathname.slice(netlifyPrefix.length)}`;
  } else if (pathname !== '/api' && !pathname.startsWith('/api/')) {
    const clean = pathname.startsWith('/') ? pathname : `/${pathname}`;
    normalizedPath = `/api${clean === '/' ? '' : clean}`;
  }

  return `${normalizedPath}${search}`;
}

function getEnvAdminPassword(): string {
  const raw = process.env.ADMIN_PASSWORD;
  return typeof raw === 'string' && raw.length > 0 ? raw : '';
}

function resolveSessionSigningKey(store: StoreShape): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret) return envSecret;

  const envPw = getEnvAdminPassword();
  if (envPw) {
    return crypto.createHmac('sha256', 'portfolio-session-v1').update(envPw).digest('hex');
  }

  if (store.sessionSecret) {
    return store.sessionSecret;
  }

  return FALLBACK_EPHEMERAL_SECRET;
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function verifyPasswordAgainstEnv(candidate: string, expected: string): boolean {
  const a = sha256Buffer(candidate);
  const b = sha256Buffer(expected);
  return crypto.timingSafeEqual(a, b);
}

function hashPasswordScrypt(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPasswordScrypt(password: string, credential: AdminCredential): boolean {
  const derived = crypto.scryptSync(password, credential.salt, 64);
  const expected = Buffer.from(credential.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signSessionToken(signingKey: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      iat: Date.now(),
      exp: Date.now() + SESSION_TTL_MS,
      nonce: crypto.randomBytes(12).toString('hex'),
    }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', signingKey)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string, signingKey: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', signingKey)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return '';
  return header.slice('Bearer '.length).trim();
}

function getAuthSource(store: StoreShape): 'env' | 'claimed' | 'unclaimed' {
  if (getEnvAdminPassword().length > 0) return 'env';
  if (store.adminCredential) return 'claimed';
  return 'unclaimed';
}

function getClientKey(req: Request): string {
  const netlifyIp = req.headers['x-nf-client-connection-ip'];
  if (typeof netlifyIp === 'string' && netlifyIp.trim()) {
    return netlifyIp.trim();
  }
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

async function sendTelegramNotification(
  text: string,
  lang: 'en' | 'es'
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim() || '';
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim() || '';

  if (!botToken || !chatId) {
    return {
      ok: false,
      status: 503,
      error:
        lang === 'es'
          ? 'El canal de notificaciones de Telegram aún no está configurado en el servidor.'
          : 'Telegram notification channel is not configured on the server yet.',
    };
  }

  try {
    const tgResponse = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
      }),
    });

    if (!tgResponse.ok) {
      return {
        ok: false,
        status: 502,
        error:
          lang === 'es'
            ? 'No se pudo entregar el mensaje a Telegram en este momento.'
            : 'Unable to deliver your notification right now. Please try again later.',
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      status: 502,
      error:
        lang === 'es'
          ? 'Error de red al enviar la notificación a Telegram.'
          : 'Network error while delivering notification.',
    };
  }
}

export function createApiApp({ store, normalizeNetlifyPath = false }: CreateApiAppOptions): express.Express {
  const app = express();
  app.set('trust proxy', true);

  if (normalizeNetlifyPath) {
    app.use((req, _res, next) => {
      req.url = normalizeNetlifyApiUrl(req.url);
      next();
    });
  }

  app.use(express.json({ limit: '32kb' }));

  const rateBuckets = new Map<string, number[]>();
  function isRateLimited(key: string, maxRequests: number, windowMs: number): boolean {
    const now = Date.now();
    const existing = rateBuckets.get(key) ?? [];
    const fresh = existing.filter((ts) => now - ts < windowMs);
    if (fresh.length >= maxRequests) {
      rateBuckets.set(key, fresh);
      return true;
    }
    fresh.push(now);
    rateBuckets.set(key, fresh);
    return false;
  }

  async function requireAdmin(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const currentStore = await store.loadStore();
      const token = extractBearerToken(req);
      const signingKey = resolveSessionSigningKey(currentStore);
      if (!token || !verifySessionToken(token, signingKey)) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }
      next();
    } catch (err) {
      next(err);
    }
  }

  // Public endpoint: returns ONLY admin-enabled comments
  app.get('/api/comments', async (_req, res, next) => {
    try {
      const currentStore = await store.loadStore();
      const publicComments = currentStore.comments.filter((c) => c.enabled);
      res.json({ comments: publicComments });
    } catch (err) {
      next(err);
    }
  });

  // Public endpoint: forwards visitor comment submission to Telegram bot (never auto-publishes)
  app.post('/api/comments/submit', async (req, res, next) => {
    try {
      const clientKey = `submit:${getClientKey(req)}`;
      if (isRateLimited(clientKey, 10, 10 * 60 * 1000)) {
        res.status(429).json({
          error: 'Too many submissions. Please wait a few minutes before trying again.',
        });
        return;
      }

      const body = (req.body ?? {}) as Record<string, unknown>;
      const lang = body.lang === 'es' ? 'es' : 'en';
      const validation = validateVisitorSubmission(
        {
          anonymous: Boolean(body.anonymous),
          name: typeof body.name === 'string' ? body.name : '',
          message: typeof body.message === 'string' ? body.message : '',
          emoji: typeof body.emoji === 'string' ? body.emoji : '',
          honeypot: typeof body.honeypot === 'string' ? body.honeypot : '',
        },
        lang
      );

      if (!validation.valid) {
        res.status(400).json({ error: 'Validation failed.', errors: validation.errors });
        return;
      }

      const telegramText = formatTelegramCommentMessage(validation.sanitized);
      const delivery = await sendTelegramNotification(telegramText, lang);
      if (!delivery.ok) {
        res.status(delivery.status).json({ error: delivery.error });
        return;
      }

      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  // Public endpoint: forwards Contact page inquiry to the same Telegram bot
  app.post('/api/contact/submit', async (req, res, next) => {
    try {
      const clientKey = `contact:${getClientKey(req)}`;
      if (isRateLimited(clientKey, 10, 10 * 60 * 1000)) {
        res.status(429).json({
          error: 'Too many submissions. Please wait a few minutes before trying again.',
        });
        return;
      }

      const body = (req.body ?? {}) as Record<string, unknown>;
      const lang = body.lang === 'es' ? 'es' : 'en';
      const input = {
        firstName: typeof body.firstName === 'string' ? body.firstName.slice(0, 80) : '',
        lastName: typeof body.lastName === 'string' ? body.lastName.slice(0, 80) : '',
        company: typeof body.company === 'string' ? body.company.slice(0, 120) : '',
        email: typeof body.email === 'string' ? body.email.slice(0, 160) : '',
        interest: typeof body.interest === 'string' ? body.interest.slice(0, 120) : '',
        message: typeof body.message === 'string' ? body.message.slice(0, 2000) : '',
        consent: Boolean(body.consent),
        honeypot: typeof body.honeypot === 'string' ? body.honeypot : '',
      };

      const validation = validateContactForm(input, lang);
      if (!validation.valid) {
        res.status(400).json({ error: 'Validation failed.', errors: validation.errors });
        return;
      }

      const telegramText = formatTelegramContactMessage({ ...input, lang });
      const delivery = await sendTelegramNotification(telegramText, lang);
      if (!delivery.ok) {
        res.status(delivery.status).json({ error: delivery.error });
        return;
      }

      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  // Admin auth status
  app.get('/api/admin/status', async (req, res, next) => {
    try {
      const currentStore = await store.loadStore();
      const token = extractBearerToken(req);
      const signingKey = resolveSessionSigningKey(currentStore);
      res.json({
        source: getAuthSource(currentStore),
        authenticated: Boolean(token && verifySessionToken(token, signingKey)),
      });
    } catch (err) {
      next(err);
    }
  });

  // One-time initial admin password claim (only when env ADMIN_PASSWORD is unset and no hash exists yet)
  app.post('/api/admin/claim', async (req, res, next) => {
    try {
      const currentStore = await store.loadStore();
      if (getAuthSource(currentStore) !== 'unclaimed') {
        res.status(409).json({ error: 'Admin password is already configured.' });
        return;
      }

      const body = (req.body ?? {}) as Record<string, unknown>;
      const password = typeof body.password === 'string' ? body.password : '';
      const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';

      if (password.length < 4 || password.length > 128) {
        res.status(400).json({ error: 'Password must be between 4 and 128 characters.' });
        return;
      }
      if (password !== confirmPassword) {
        res.status(400).json({ error: 'Passwords do not match.' });
        return;
      }

      const { salt, hash } = hashPasswordScrypt(password);
      const sessionSecret =
        currentStore.sessionSecret || crypto.randomBytes(32).toString('hex');

      const nextStore: StoreShape = {
        ...currentStore,
        sessionSecret,
        adminCredential: {
          salt,
          hash,
          claimedAt: new Date().toISOString(),
        },
      };

      await store.saveStore(nextStore);
      const signingKey = resolveSessionSigningKey(nextStore);

      res.status(201).json({
        token: signSessionToken(signingKey),
        source: 'claimed',
      });
    } catch (err) {
      next(err);
    }
  });

  // Admin login
  app.post('/api/admin/login', async (req, res, next) => {
    try {
      const clientKey = `login:${getClientKey(req)}`;
      if (isRateLimited(clientKey, 15, 15 * 60 * 1000)) {
        res.status(429).json({
          error: 'Too many login attempts. Please wait before trying again.',
        });
        return;
      }

      let currentStore = await store.loadStore();
      const source = getAuthSource(currentStore);
      if (source === 'unclaimed') {
        res.status(409).json({ error: 'Initial admin password has not been claimed yet.' });
        return;
      }

      const body = (req.body ?? {}) as Record<string, unknown>;
      const password = typeof body.password === 'string' ? body.password : '';
      if (!password) {
        res.status(400).json({ error: 'Password is required.' });
        return;
      }

      const envPw = getEnvAdminPassword();
      const valid =
        envPw.length > 0
          ? verifyPasswordAgainstEnv(password, envPw)
          : Boolean(
              currentStore.adminCredential &&
                verifyPasswordScrypt(password, currentStore.adminCredential)
            );

      if (!valid) {
        res.status(401).json({ error: 'Invalid admin password.' });
        return;
      }

      // Ensure persistent signing secret exists if SESSION_SECRET & ADMIN_PASSWORD are both unset
      if (!process.env.SESSION_SECRET?.trim() && !envPw && !currentStore.sessionSecret) {
        currentStore = {
          ...currentStore,
          sessionSecret: crypto.randomBytes(32).toString('hex'),
        };
        await store.saveStore(currentStore);
      }

      const signingKey = resolveSessionSigningKey(currentStore);
      res.json({ token: signSessionToken(signingKey), source });
    } catch (err) {
      next(err);
    }
  });

  // Protected Admin Comment CRUD
  app.get('/api/admin/comments', requireAdmin, async (_req, res, next) => {
    try {
      const currentStore = await store.loadStore();
      res.json({ comments: currentStore.comments });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/admin/comments', requireAdmin, async (req, res, next) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const validation = validateAdminCommentInput({
        name: typeof body.name === 'string' ? body.name : '',
        message: typeof body.message === 'string' ? body.message : '',
        emoji: typeof body.emoji === 'string' ? body.emoji : '',
        avatarCategory: body.avatarCategory as PortfolioComment['avatarCategory'],
        avatarId: typeof body.avatarId === 'string' ? body.avatarId : 'unknown',
        enabled: Boolean(body.enabled),
      });

      if (!validation.valid) {
        res.status(400).json({ error: 'Validation failed.', errors: validation.errors });
        return;
      }

      const currentStore = await store.loadStore();
      const now = new Date().toISOString();
      const created: PortfolioComment = {
        id: crypto.randomUUID(),
        ...validation.sanitized,
        createdAt: now,
        updatedAt: now,
      };

      await store.saveStore({
        ...currentStore,
        comments: [created, ...currentStore.comments],
      });

      res.status(201).json({ comment: created });
    } catch (err) {
      next(err);
    }
  });

  app.put('/api/admin/comments/:id', requireAdmin, async (req, res, next) => {
    try {
      const id = req.params.id;
      const currentStore = await store.loadStore();
      const index = currentStore.comments.findIndex((c) => c.id === id);
      if (index === -1) {
        res.status(404).json({ error: 'Comment not found.' });
        return;
      }

      const existing = currentStore.comments[index];
      const body = (req.body ?? {}) as Record<string, unknown>;
      const validation = validateAdminCommentInput({
        name: typeof body.name === 'string' ? body.name : existing.name,
        message: typeof body.message === 'string' ? body.message : existing.message,
        emoji: typeof body.emoji === 'string' ? body.emoji : existing.emoji,
        avatarCategory:
          (body.avatarCategory as PortfolioComment['avatarCategory']) ?? existing.avatarCategory,
        avatarId: typeof body.avatarId === 'string' ? body.avatarId : existing.avatarId,
        enabled: typeof body.enabled === 'boolean' ? body.enabled : existing.enabled,
      });

      if (!validation.valid) {
        res.status(400).json({ error: 'Validation failed.', errors: validation.errors });
        return;
      }

      const updated: PortfolioComment = {
        ...existing,
        ...validation.sanitized,
        updatedAt: new Date().toISOString(),
      };

      const nextComments = [...currentStore.comments];
      nextComments[index] = updated;
      await store.saveStore({ ...currentStore, comments: nextComments });

      res.json({ comment: updated });
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/admin/comments/:id/toggle', requireAdmin, async (req, res, next) => {
    try {
      const id = req.params.id;
      const currentStore = await store.loadStore();
      const index = currentStore.comments.findIndex((c) => c.id === id);
      if (index === -1) {
        res.status(404).json({ error: 'Comment not found.' });
        return;
      }

      const existing = currentStore.comments[index];
      const body = (req.body ?? {}) as Record<string, unknown>;
      const nextEnabled =
        typeof body.enabled === 'boolean' ? body.enabled : !existing.enabled;
      const updated: PortfolioComment = {
        ...existing,
        enabled: nextEnabled,
        updatedAt: new Date().toISOString(),
      };

      const nextComments = [...currentStore.comments];
      nextComments[index] = updated;
      await store.saveStore({ ...currentStore, comments: nextComments });

      res.json({ comment: updated });
    } catch (err) {
      next(err);
    }
  });

  app.delete('/api/admin/comments/:id', requireAdmin, async (req, res, next) => {
    try {
      const id = req.params.id;
      const currentStore = await store.loadStore();
      const exists = currentStore.comments.some((c) => c.id === id);
      if (!exists) {
        res.status(404).json({ error: 'Comment not found.' });
        return;
      }

      const nextComments = currentStore.comments.filter((c) => c.id !== id);
      await store.saveStore({ ...currentStore, comments: nextComments });
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (!req.path.startsWith('/api/') && req.path !== '/api') {
      next(err);
      return;
    }
    const message = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
    console.error(`[API] ${req.method} ${req.path} failed:`, message);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Internal server error.' });
    }
  });

  return app;
}
