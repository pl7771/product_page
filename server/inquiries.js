/**
 * Website inquiries (询盘) — the "快速咨询" form on the site posts here.
 *
 * Stored in the same SQLite file as articles (server/data/articles.db, table
 * `inquiries`) and listed in the admin panel at /admin/inquiries.
 *
 * Optional instant notification (server/.env, never committed):
 *   WECOM_WEBHOOK_URL   企业微信群机器人 webhook URL. When set, every new inquiry
 *                       is also pushed to that WeCom group as a text message.
 */
import { db } from './db.js';

db.exec(`
  CREATE TABLE IF NOT EXISTS inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL,
    name TEXT NOT NULL DEFAULT '',
    contact TEXT NOT NULL,
    project_type TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL DEFAULT '',
    lang TEXT NOT NULL DEFAULT 'zh',
    page TEXT NOT NULL DEFAULT '',
    ip TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'new'
  )
`);

const LIMITS = { name: 60, contact: 100, projectType: 60, message: 2000, page: 300 };
const STATUSES = new Set(['new', 'handled']);

const clean = (value, max) =>
  String(value ?? '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, max);

const toApi = (row) => ({
  id: row.id,
  createdAt: row.created_at,
  name: row.name,
  contact: row.contact,
  projectType: row.project_type,
  message: row.message,
  lang: row.lang,
  page: row.page,
  status: row.status,
});

/** Validates a public form body. Returns { inquiry } or { error }. */
export const parseInquiry = (body = {}) => {
  // Honeypot: a hidden field real visitors never fill in.
  if (clean(body.website, 200)) return { error: 'spam' };

  const inquiry = {
    name: clean(body.name, LIMITS.name),
    contact: clean(body.contact, LIMITS.contact),
    projectType: clean(body.projectType, LIMITS.projectType),
    message: clean(body.message, LIMITS.message),
    lang: body.lang === 'en' ? 'en' : 'zh',
    page: clean(body.page, LIMITS.page),
  };

  // A phone number, WeChat ID or email — at least 5 characters to reach someone.
  if (inquiry.contact.length < 5) return { error: 'contact_required' };
  return { inquiry };
};

export const addInquiry = (inquiry, ip = '') => {
  const createdAt = new Date().toISOString();
  const { lastInsertRowid } = db
    .prepare(
      `INSERT INTO inquiries (created_at, name, contact, project_type, message, lang, page, ip)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      createdAt,
      inquiry.name,
      inquiry.contact,
      inquiry.projectType,
      inquiry.message,
      inquiry.lang,
      inquiry.page,
      clean(ip, 64),
    );
  return getInquiry(Number(lastInsertRowid));
};

export const getInquiry = (id) => {
  const row = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(Number(id));
  return row ? toApi(row) : null;
};

export const readInquiries = () =>
  db.prepare('SELECT * FROM inquiries ORDER BY id DESC LIMIT 500').all().map(toApi);

export const setInquiryStatus = (id, status) => {
  if (!STATUSES.has(status)) return null;
  db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').run(status, Number(id));
  return getInquiry(id);
};

export const deleteInquiry = (id) => {
  db.prepare('DELETE FROM inquiries WHERE id = ?').run(Number(id));
};

/* ---- Simple per-IP rate limit (in memory; resets on restart) ---- */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map();

export const isRateLimited = (ip) => {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
    }
  }
  return false;
};

/* ---- Optional WeCom (企业微信) group-bot notification ---- */
const WEBHOOK = process.env.WECOM_WEBHOOK_URL;

export const notifyInquiry = async (inquiry) => {
  if (!WEBHOOK) return;
  const lines = [
    `【官网新询盘 #${inquiry.id}】`,
    `称呼：${inquiry.name || '—'}`,
    `联系方式：${inquiry.contact}`,
    inquiry.projectType ? `项目类型：${inquiry.projectType}` : null,
    inquiry.message ? `需求：${inquiry.message}` : null,
    `语言：${inquiry.lang}  页面：${inquiry.page || '/'}`,
  ].filter(Boolean);

  try {
    await fetch(WEBHOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ msgtype: 'text', text: { content: lines.join('\n') } }),
      signal: AbortSignal.timeout(5000),
    });
  } catch (error) {
    console.warn('Inquiry notification failed:', error.message);
  }
};
