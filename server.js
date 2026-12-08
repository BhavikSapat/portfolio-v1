// server.ts
import "dotenv/config";
import express2 from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// src/server/createApiApp.ts
import express from "express";
import crypto from "node:crypto";

// src/utils/commentsLogic.ts
function isValidAvatarCategory(value) {
  return value === "male-developer" || value === "female-developer" || value === "incognito";
}
var VISITOR_VALIDATION_COPY = {
  en: {
    nameRequired: "Please enter your name or choose Submit anonymously.",
    nameTooLong: "Name must be 80 characters or fewer.",
    messageRequired: "Please write at least 3 characters in your message.",
    messageTooLong: "Message must be 500 characters or fewer.",
    emojiTooLong: "Please pick a single emoji."
  },
  es: {
    nameRequired: "Introduce tu nombre o elige Enviar de forma an\xF3nima.",
    nameTooLong: "El nombre debe tener 80 caracteres o menos.",
    messageRequired: "Escribe al menos 3 caracteres en tu mensaje.",
    messageTooLong: "El mensaje debe tener 500 caracteres o menos.",
    emojiTooLong: "Elige un solo emoji."
  }
};
function validateVisitorSubmission(input, lang = "en") {
  const copy = VISITOR_VALIDATION_COPY[lang] ?? VISITOR_VALIDATION_COPY.en;
  const errors = {};
  if (input.honeypot && input.honeypot.trim().length > 0) {
    errors.message = copy.messageRequired;
    return {
      valid: false,
      errors,
      sanitized: { anonymous: Boolean(input.anonymous), name: "", message: "", emoji: "" }
    };
  }
  const anonymous = Boolean(input.anonymous);
  const rawName = typeof input.name === "string" ? input.name.trim() : "";
  const name = anonymous ? "Anonymous" : rawName;
  const message = typeof input.message === "string" ? input.message.trim() : "";
  const emoji = typeof input.emoji === "string" ? input.emoji.trim() : "";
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
      emoji
    }
  };
}
function validateAdminCommentInput(input) {
  const errors = {};
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const message = typeof input.message === "string" ? input.message.trim() : "";
  const emoji = typeof input.emoji === "string" ? input.emoji.trim() : "";
  const avatarCategory = isValidAvatarCategory(input.avatarCategory) ? input.avatarCategory : "incognito";
  const avatarId = typeof input.avatarId === "string" && input.avatarId.trim() ? input.avatarId.trim().slice(0, 64) : "unknown";
  if (name.length < 1 || name.length > 80) {
    errors.name = "Name must be between 1 and 80 characters.";
  }
  if (message.length < 3 || message.length > 500) {
    errors.message = "Message must be between 3 and 500 characters.";
  }
  if (emoji.length > 16) {
    errors.emoji = "Emoji must be 16 characters or fewer.";
  }
  if (!isValidAvatarCategory(input.avatarCategory)) {
    errors.avatarCategory = "Invalid avatar category.";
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
      enabled: Boolean(input.enabled)
    }
  };
}
function formatTelegramCommentMessage(input) {
  const senderLine = input.anonymous ? "Visitor: Anonymous" : `Visitor: ${input.name.trim() || "Named Visitor"} (Named)`;
  const emojiLine = `Emoji: ${input.emoji && input.emoji.trim() ? input.emoji.trim() : "None"}`;
  const body = input.message.trim();
  return [
    "New Portfolio Comment Submission",
    "",
    senderLine,
    emojiLine,
    "",
    "Message:",
    body
  ].join("\n");
}

// src/utils/portfolioLogic.ts
var _sharedFluidOut = new Float64Array(3);
var VALIDATION_MESSAGES = {
  en: {
    honeypot: "Invalid submission.",
    firstName: "First name is required.",
    lastName: "Last name is required.",
    emailRequired: "Email is required.",
    emailInvalid: "Please enter a valid email address.",
    interest: "Please select an area of interest.",
    message: "Please share at least 10 characters about your project.",
    consent: "Please confirm your consent to send this enquiry."
  },
  es: {
    honeypot: "Env\xEDo no v\xE1lido.",
    firstName: "El nombre es obligatorio.",
    lastName: "El apellido es obligatorio.",
    emailRequired: "El correo electr\xF3nico es obligatorio.",
    emailInvalid: "Introduce una direcci\xF3n de correo v\xE1lida.",
    interest: "Selecciona un \xE1rea de inter\xE9s.",
    message: "Comparte al menos 10 caracteres sobre tu proyecto.",
    consent: "Confirma tu consentimiento para enviar esta consulta."
  }
};
function validateContactForm(input, lang = "en") {
  const errors = {};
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
    errors
  };
}
function formatTelegramContactMessage(input) {
  const fullName = `${input.firstName.trim()} ${input.lastName.trim()}`.trim() || "Not provided";
  const company = input.company && input.company.trim() ? input.company.trim() : "Not provided";
  const email = input.email.trim();
  const interest = input.interest.trim() || "Not specified";
  const langLabel = input.lang === "es" ? "ES" : "EN";
  const message = input.message.trim();
  return [
    "New Portfolio Contact Inquiry",
    "",
    `Name: ${fullName}`,
    `Email: ${email}`,
    `Organization / Project: ${company}`,
    `Area of Interest: ${interest}`,
    `Language: ${langLabel}`,
    "",
    "Message:",
    message
  ].join("\n");
}

// src/server/createApiApp.ts
var SESSION_TTL_MS = 12 * 60 * 60 * 1e3;
var FALLBACK_EPHEMERAL_SECRET = crypto.randomBytes(32).toString("hex");
function normalizeStoreShape(raw) {
  if (!raw || typeof raw !== "object") {
    return { adminCredential: null, comments: [] };
  }
  const parsed = raw;
  const adminCredential = parsed.adminCredential && typeof parsed.adminCredential === "object" && typeof parsed.adminCredential.salt === "string" && typeof parsed.adminCredential.hash === "string" && typeof parsed.adminCredential.claimedAt === "string" ? parsed.adminCredential : null;
  const sessionSecret = typeof parsed.sessionSecret === "string" && parsed.sessionSecret.length >= 32 ? parsed.sessionSecret : void 0;
  return {
    adminCredential,
    comments: Array.isArray(parsed.comments) ? parsed.comments : [],
    ...sessionSecret ? { sessionSecret } : {}
  };
}
function normalizeNetlifyApiUrl(rawUrl) {
  const qIndex = rawUrl.indexOf("?");
  const pathname = qIndex >= 0 ? rawUrl.slice(0, qIndex) : rawUrl;
  const search = qIndex >= 0 ? rawUrl.slice(qIndex) : "";
  const netlifyPrefix = "/.netlify/functions/api";
  let normalizedPath = pathname;
  if (pathname === netlifyPrefix || pathname === `${netlifyPrefix}/`) {
    normalizedPath = "/api";
  } else if (pathname.startsWith(`${netlifyPrefix}/`)) {
    normalizedPath = `/api${pathname.slice(netlifyPrefix.length)}`;
  } else if (pathname !== "/api" && !pathname.startsWith("/api/")) {
    const clean = pathname.startsWith("/") ? pathname : `/${pathname}`;
    normalizedPath = `/api${clean === "/" ? "" : clean}`;
  }
  return `${normalizedPath}${search}`;
}
function getEnvAdminPassword() {
  const raw = process.env.ADMIN_PASSWORD;
  return typeof raw === "string" && raw.length > 0 ? raw : "";
}
function resolveSessionSigningKey(store) {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret) return envSecret;
  const envPw = getEnvAdminPassword();
  if (envPw) {
    return crypto.createHmac("sha256", "portfolio-session-v1").update(envPw).digest("hex");
  }
  if (store.sessionSecret) {
    return store.sessionSecret;
  }
  return FALLBACK_EPHEMERAL_SECRET;
}
function sha256Buffer(value) {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}
function verifyPasswordAgainstEnv(candidate, expected) {
  const a = sha256Buffer(candidate);
  const b = sha256Buffer(expected);
  return crypto.timingSafeEqual(a, b);
}
function hashPasswordScrypt(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash: derived };
}
function verifyPasswordScrypt(password, credential) {
  const derived = crypto.scryptSync(password, credential.salt, 64);
  const expected = Buffer.from(credential.hash, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}
function signSessionToken(signingKey) {
  const payload = Buffer.from(
    JSON.stringify({
      role: "admin",
      iat: Date.now(),
      exp: Date.now() + SESSION_TTL_MS,
      nonce: crypto.randomBytes(12).toString("hex")
    }),
    "utf8"
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", signingKey).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}
function verifySessionToken(token, signingKey) {
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;
  const expectedSig = crypto.createHmac("sha256", signingKey).update(payload).digest("base64url");
  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return parsed.role === "admin" && typeof parsed.exp === "number" && parsed.exp > Date.now();
  } catch {
    return false;
  }
}
function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return "";
  return header.slice("Bearer ".length).trim();
}
function getAuthSource(store) {
  if (getEnvAdminPassword().length > 0) return "env";
  if (store.adminCredential) return "claimed";
  return "unclaimed";
}
function getClientKey(req) {
  const netlifyIp = req.headers["x-nf-client-connection-ip"];
  if (typeof netlifyIp === "string" && netlifyIp.trim()) {
    return netlifyIp.trim();
  }
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || "unknown";
}
async function sendTelegramNotification(text, lang) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim() || "";
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim() || "";
  if (!botToken || !chatId) {
    return {
      ok: false,
      status: 503,
      error: lang === "es" ? "El canal de notificaciones de Telegram a\xFAn no est\xE1 configurado en el servidor." : "Telegram notification channel is not configured on the server yet."
    };
  }
  try {
    const tgResponse = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text
      })
    });
    if (!tgResponse.ok) {
      return {
        ok: false,
        status: 502,
        error: lang === "es" ? "No se pudo entregar el mensaje a Telegram en este momento." : "Unable to deliver your notification right now. Please try again later."
      };
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      status: 502,
      error: lang === "es" ? "Error de red al enviar la notificaci\xF3n a Telegram." : "Network error while delivering notification."
    };
  }
}
function createApiApp({ store, normalizeNetlifyPath = false }) {
  const app = express();
  app.set("trust proxy", true);
  if (normalizeNetlifyPath) {
    app.use((req, _res, next) => {
      req.url = normalizeNetlifyApiUrl(req.url);
      next();
    });
  }
  app.use(express.json({ limit: "32kb" }));
  const rateBuckets = /* @__PURE__ */ new Map();
  function isRateLimited(key, maxRequests, windowMs) {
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
  async function requireAdmin(req, res, next) {
    try {
      const currentStore = await store.loadStore();
      const token = extractBearerToken(req);
      const signingKey = resolveSessionSigningKey(currentStore);
      if (!token || !verifySessionToken(token, signingKey)) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }
      next();
    } catch (err) {
      next(err);
    }
  }
  app.get("/api/comments", async (_req, res, next) => {
    try {
      const currentStore = await store.loadStore();
      const publicComments = currentStore.comments.filter((c) => c.enabled);
      res.json({ comments: publicComments });
    } catch (err) {
      next(err);
    }
  });
  app.post("/api/comments/submit", async (req, res, next) => {
    try {
      const clientKey = `submit:${getClientKey(req)}`;
      if (isRateLimited(clientKey, 10, 10 * 60 * 1e3)) {
        res.status(429).json({
          error: "Too many submissions. Please wait a few minutes before trying again."
        });
        return;
      }
      const body = req.body ?? {};
      const lang = body.lang === "es" ? "es" : "en";
      const validation = validateVisitorSubmission(
        {
          anonymous: Boolean(body.anonymous),
          name: typeof body.name === "string" ? body.name : "",
          message: typeof body.message === "string" ? body.message : "",
          emoji: typeof body.emoji === "string" ? body.emoji : "",
          honeypot: typeof body.honeypot === "string" ? body.honeypot : ""
        },
        lang
      );
      if (!validation.valid) {
        res.status(400).json({ error: "Validation failed.", errors: validation.errors });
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
  app.post("/api/contact/submit", async (req, res, next) => {
    try {
      const clientKey = `contact:${getClientKey(req)}`;
      if (isRateLimited(clientKey, 10, 10 * 60 * 1e3)) {
        res.status(429).json({
          error: "Too many submissions. Please wait a few minutes before trying again."
        });
        return;
      }
      const body = req.body ?? {};
      const lang = body.lang === "es" ? "es" : "en";
      const input = {
        firstName: typeof body.firstName === "string" ? body.firstName.slice(0, 80) : "",
        lastName: typeof body.lastName === "string" ? body.lastName.slice(0, 80) : "",
        company: typeof body.company === "string" ? body.company.slice(0, 120) : "",
        email: typeof body.email === "string" ? body.email.slice(0, 160) : "",
        interest: typeof body.interest === "string" ? body.interest.slice(0, 120) : "",
        message: typeof body.message === "string" ? body.message.slice(0, 2e3) : "",
        consent: Boolean(body.consent),
        honeypot: typeof body.honeypot === "string" ? body.honeypot : ""
      };
      const validation = validateContactForm(input, lang);
      if (!validation.valid) {
        res.status(400).json({ error: "Validation failed.", errors: validation.errors });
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
  app.get("/api/admin/status", async (req, res, next) => {
    try {
      const currentStore = await store.loadStore();
      const token = extractBearerToken(req);
      const signingKey = resolveSessionSigningKey(currentStore);
      res.json({
        source: getAuthSource(currentStore),
        authenticated: Boolean(token && verifySessionToken(token, signingKey))
      });
    } catch (err) {
      next(err);
    }
  });
  app.post("/api/admin/claim", async (req, res, next) => {
    try {
      const currentStore = await store.loadStore();
      if (getAuthSource(currentStore) !== "unclaimed") {
        res.status(409).json({ error: "Admin password is already configured." });
        return;
      }
      const body = req.body ?? {};
      const password = typeof body.password === "string" ? body.password : "";
      const confirmPassword = typeof body.confirmPassword === "string" ? body.confirmPassword : "";
      if (password.length < 4 || password.length > 128) {
        res.status(400).json({ error: "Password must be between 4 and 128 characters." });
        return;
      }
      if (password !== confirmPassword) {
        res.status(400).json({ error: "Passwords do not match." });
        return;
      }
      const { salt, hash } = hashPasswordScrypt(password);
      const sessionSecret = currentStore.sessionSecret || crypto.randomBytes(32).toString("hex");
      const nextStore = {
        ...currentStore,
        sessionSecret,
        adminCredential: {
          salt,
          hash,
          claimedAt: (/* @__PURE__ */ new Date()).toISOString()
        }
      };
      await store.saveStore(nextStore);
      const signingKey = resolveSessionSigningKey(nextStore);
      res.status(201).json({
        token: signSessionToken(signingKey),
        source: "claimed"
      });
    } catch (err) {
      next(err);
    }
  });
  app.post("/api/admin/login", async (req, res, next) => {
    try {
      const clientKey = `login:${getClientKey(req)}`;
      if (isRateLimited(clientKey, 15, 15 * 60 * 1e3)) {
        res.status(429).json({
          error: "Too many login attempts. Please wait before trying again."
        });
        return;
      }
      let currentStore = await store.loadStore();
      const source = getAuthSource(currentStore);
      if (source === "unclaimed") {
        res.status(409).json({ error: "Initial admin password has not been claimed yet." });
        return;
      }
      const body = req.body ?? {};
      const password = typeof body.password === "string" ? body.password : "";
      if (!password) {
        res.status(400).json({ error: "Password is required." });
        return;
      }
      const envPw = getEnvAdminPassword();
      const valid = envPw.length > 0 ? verifyPasswordAgainstEnv(password, envPw) : Boolean(
        currentStore.adminCredential && verifyPasswordScrypt(password, currentStore.adminCredential)
      );
      if (!valid) {
        res.status(401).json({ error: "Invalid admin password." });
        return;
      }
      if (!process.env.SESSION_SECRET?.trim() && !envPw && !currentStore.sessionSecret) {
        currentStore = {
          ...currentStore,
          sessionSecret: crypto.randomBytes(32).toString("hex")
        };
        await store.saveStore(currentStore);
      }
      const signingKey = resolveSessionSigningKey(currentStore);
      res.json({ token: signSessionToken(signingKey), source });
    } catch (err) {
      next(err);
    }
  });
  app.get("/api/admin/comments", requireAdmin, async (_req, res, next) => {
    try {
      const currentStore = await store.loadStore();
      res.json({ comments: currentStore.comments });
    } catch (err) {
      next(err);
    }
  });
  app.post("/api/admin/comments", requireAdmin, async (req, res, next) => {
    try {
      const body = req.body ?? {};
      const validation = validateAdminCommentInput({
        name: typeof body.name === "string" ? body.name : "",
        message: typeof body.message === "string" ? body.message : "",
        emoji: typeof body.emoji === "string" ? body.emoji : "",
        avatarCategory: body.avatarCategory,
        avatarId: typeof body.avatarId === "string" ? body.avatarId : "unknown",
        enabled: Boolean(body.enabled)
      });
      if (!validation.valid) {
        res.status(400).json({ error: "Validation failed.", errors: validation.errors });
        return;
      }
      const currentStore = await store.loadStore();
      const now = (/* @__PURE__ */ new Date()).toISOString();
      const created = {
        id: crypto.randomUUID(),
        ...validation.sanitized,
        createdAt: now,
        updatedAt: now
      };
      await store.saveStore({
        ...currentStore,
        comments: [created, ...currentStore.comments]
      });
      res.status(201).json({ comment: created });
    } catch (err) {
      next(err);
    }
  });
  app.put("/api/admin/comments/:id", requireAdmin, async (req, res, next) => {
    try {
      const id = req.params.id;
      const currentStore = await store.loadStore();
      const index = currentStore.comments.findIndex((c) => c.id === id);
      if (index === -1) {
        res.status(404).json({ error: "Comment not found." });
        return;
      }
      const existing = currentStore.comments[index];
      const body = req.body ?? {};
      const validation = validateAdminCommentInput({
        name: typeof body.name === "string" ? body.name : existing.name,
        message: typeof body.message === "string" ? body.message : existing.message,
        emoji: typeof body.emoji === "string" ? body.emoji : existing.emoji,
        avatarCategory: body.avatarCategory ?? existing.avatarCategory,
        avatarId: typeof body.avatarId === "string" ? body.avatarId : existing.avatarId,
        enabled: typeof body.enabled === "boolean" ? body.enabled : existing.enabled
      });
      if (!validation.valid) {
        res.status(400).json({ error: "Validation failed.", errors: validation.errors });
        return;
      }
      const updated = {
        ...existing,
        ...validation.sanitized,
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      const nextComments = [...currentStore.comments];
      nextComments[index] = updated;
      await store.saveStore({ ...currentStore, comments: nextComments });
      res.json({ comment: updated });
    } catch (err) {
      next(err);
    }
  });
  app.patch("/api/admin/comments/:id/toggle", requireAdmin, async (req, res, next) => {
    try {
      const id = req.params.id;
      const currentStore = await store.loadStore();
      const index = currentStore.comments.findIndex((c) => c.id === id);
      if (index === -1) {
        res.status(404).json({ error: "Comment not found." });
        return;
      }
      const existing = currentStore.comments[index];
      const body = req.body ?? {};
      const nextEnabled = typeof body.enabled === "boolean" ? body.enabled : !existing.enabled;
      const updated = {
        ...existing,
        enabled: nextEnabled,
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      const nextComments = [...currentStore.comments];
      nextComments[index] = updated;
      await store.saveStore({ ...currentStore, comments: nextComments });
      res.json({ comment: updated });
    } catch (err) {
      next(err);
    }
  });
  app.delete("/api/admin/comments/:id", requireAdmin, async (req, res, next) => {
    try {
      const id = req.params.id;
      const currentStore = await store.loadStore();
      const exists = currentStore.comments.some((c) => c.id === id);
      if (!exists) {
        res.status(404).json({ error: "Comment not found." });
        return;
      }
      const nextComments = currentStore.comments.filter((c) => c.id !== id);
      await store.saveStore({ ...currentStore, comments: nextComments });
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });
  app.use((err, req, res, next) => {
    if (!req.path.startsWith("/api/") && req.path !== "/api") {
      next(err);
      return;
    }
    const message = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
    console.error(`[API] ${req.method} ${req.path} failed:`, message);
    if (!res.headersSent) {
      res.status(500).json({ error: "Internal server error." });
    }
  });
  return app;
}

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname2 = path.dirname(__filename);
var PORT = 3e3;
var IS_PROD = process.env.NODE_ENV === "production";
var DATA_DIR = path.resolve(__dirname2, "data");
var STORE_PATH = path.resolve(DATA_DIR, "comments-store.json");
function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial = { adminCredential: null, comments: [] };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, "utf8");
    return normalizeStoreShape(JSON.parse(raw));
  } catch {
    return { adminCredential: null, comments: [] };
  }
}
var storeState = ensureStore();
var writeChain = Promise.resolve();
function persistStore(nextStore) {
  storeState = nextStore;
  writeChain = writeChain.then(async () => {
    if (!fs.existsSync(DATA_DIR)) {
      await fs.promises.mkdir(DATA_DIR, { recursive: true });
    }
    const tmpPath = `${STORE_PATH}.${process.pid}.tmp`;
    await fs.promises.writeFile(tmpPath, JSON.stringify(nextStore, null, 2), "utf8");
    await fs.promises.rename(tmpPath, STORE_PATH);
  });
  return writeChain;
}
var fileStoreAdapter = {
  async loadStore() {
    return storeState;
  },
  async saveStore(nextStore) {
    await persistStore(nextStore);
  }
};
async function startServer() {
  const app = createApiApp({ store: fileStoreAdapter });
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: "spa"
    });
    app.use(vite.middlewares);
    app.use("*", async (req, res, next) => {
      if (req.originalUrl.startsWith("/api/")) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(__dirname2, "index.html");
        const template = await fs.promises.readFile(indexPath, "utf8");
        const html = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ "Content-Type": "text/html" }).end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname2, "dist");
    app.use(express2.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.resolve(distDir, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}
startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
