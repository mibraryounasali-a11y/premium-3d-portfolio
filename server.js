// Premium Futuristic 3D Developer Portfolio - backend
// Node.js + Express. Data is stored in JSON files under data/ by default;
// set DATABASE_URL (Neon Postgres) to store data in Postgres instead, so it
// survives redeploys on hosts with ephemeral disks such as Render.
// Run: double-click run.bat (Windows) or ./run.sh (Mac/Linux),
// or: npm install (only if node_modules is missing), then node server.js,
// then open http://localhost:3000
//
// Admin: Inbox and Manage are protected by an admin login.
// Set ADMIN_PASSWORD in the environment (recommended on Render), or open the
// site once and use the Admin button to create the password on first use.
// Contact messages are saved to the inbox AND emailed to the owner in real
// time through FormSubmit (https://formsubmit.co). The very first email
// triggers a one-time activation link in the owner's Gmail; after that
// activation click, every message is delivered as a real email.
const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const OWNER_EMAIL = process.env.OWNER_EMAIL || 'mibraryounasali@gmail.com';

app.use(express.json());
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.use(express.static(path.join(__dirname, 'public')));

// ---------- Storage layer ----------
// Default: JSON files under data/ (local development).
// When DATABASE_URL is set (Neon Postgres connection string), all mutable
// data lives in a Postgres kv_store table via Neon's serverless HTTP SQL
// API, so registered users, orders and messages survive redeploys on
// hosts with ephemeral disks (Render). No extra npm dependencies.
const DATABASE_URL = process.env.DATABASE_URL || '';
let storageMode = DATABASE_URL ? 'postgres' : 'file';
const STORE_KEYS = ['portfolio.json', 'admin.json', 'messages.json', 'briefs.json', 'payments.json', 'settings.json', 'users.json'];
const storeCache = {};
let writeQueue = Promise.resolve();

function cloneValue(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

function readJsonFile(name, fallback) {
  const file = path.join(DATA_DIR, name);
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    return fallback;
  }
}

function neonHttpBase() {
  if (process.env.NEON_HTTP_BASE) return process.env.NEON_HTTP_BASE.replace(/\/$/, '');
  try {
    return 'https://' + new URL(DATABASE_URL).hostname;
  } catch (e) {
    return '';
  }
}

async function sql(query, params) {
  const base = neonHttpBase();
  if (!base) throw new Error('DATABASE_URL is not a valid Postgres connection string.');
  const res = await fetch(base + '/sql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Neon-Connection-String': DATABASE_URL },
    body: JSON.stringify({ query, params: params || [] }),
  });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch (e) { /* non-JSON error body */ }
  if (!res.ok) {
    throw new Error('Neon SQL HTTP ' + res.status + ': ' + String((data && data.message) || text).slice(0, 300));
  }
  return data || {};
}

async function persistKey(name) {
  await sql(
    'INSERT INTO kv_store (key, value) VALUES ($1, $2::jsonb) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()',
    [name, JSON.stringify(storeCache[name])]
  );
}

function readJson(name, fallback) {
  if (storageMode === 'postgres') {
    return Object.prototype.hasOwnProperty.call(storeCache, name) ? cloneValue(storeCache[name]) : cloneValue(fallback);
  }
  return readJsonFile(name, fallback);
}

// Returns a promise that resolves once the value is durably stored.
// In file mode the write is synchronous and the promise is already resolved.
// Auth/payment handlers await this before responding.
function writeJson(name, value) {
  if (storageMode !== 'postgres') {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(path.join(DATA_DIR, name), JSON.stringify(value, null, 2));
    return Promise.resolve();
  }
  storeCache[name] = cloneValue(value);
  const task = writeQueue.then(() => persistKey(name));
  writeQueue = task.catch((err) => {
    console.error('Postgres persist failed for ' + name + ':', err.message);
  });
  return task;
}

async function initStorage() {
  if (storageMode !== 'postgres') return;
  await sql('CREATE TABLE IF NOT EXISTS kv_store (key TEXT PRIMARY KEY, value JSONB NOT NULL, updated_at TIMESTAMPTZ DEFAULT now())', []);
  const result = await sql('SELECT key, value FROM kv_store', []);
  const rows = (result && result.rows) || [];
  rows.forEach((row) => { storeCache[row.key] = row.value; });
  // First-boot migration: seed any missing keys from existing data/*.json
  // files (the seed content shipped in the repo), so nothing is lost.
  for (const name of STORE_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(storeCache, name)) {
      const fileValue = readJsonFile(name, undefined);
      if (fileValue !== undefined) {
        storeCache[name] = fileValue;
        await persistKey(name);
      }
    }
  }
  console.log('Postgres storage ready (' + Object.keys(storeCache).length + ' keys loaded).');
}

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function loadPortfolio() {
  return readJson('portfolio.json', { profile: {}, skills: [], services: [], projects: [], timeline: [] });
}

function savePortfolio(data) {
  return writeJson('portfolio.json', data);
}

// ---------- Admin auth ----------
function loadAdmin() {
  return readJson('admin.json', null);
}

function adminSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  const admin = loadAdmin() || {};
  if (!admin.secret) {
    admin.secret = crypto.randomBytes(32).toString('hex');
    writeJson('admin.json', admin);
  }
  return admin.secret;
}

function hashPassword(password, salt) {
  return crypto.scryptSync(String(password), salt, 64).toString('hex');
}

function adminConfigured() {
  if (process.env.ADMIN_PASSWORD) return true;
  const admin = loadAdmin();
  return Boolean(admin && admin.salt && admin.hash);
}

function verifyPassword(password) {
  if (process.env.ADMIN_PASSWORD) {
    const a = Buffer.from(String(password));
    const b = Buffer.from(process.env.ADMIN_PASSWORD);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  const admin = loadAdmin();
  if (!admin || !admin.salt || !admin.hash) return false;
  const candidate = Buffer.from(hashPassword(password, admin.salt), 'hex');
  const stored = Buffer.from(admin.hash, 'hex');
  return candidate.length === stored.length && crypto.timingSafeEqual(candidate, stored);
}

function makeSessionToken() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })).toString('base64url');
  const sig = crypto.createHmac('sha256', adminSecret()).update(payload).digest('base64url');
  return payload + '.' + sig;
}

function parseCookies(req) {
  const out = {};
  String(req.headers.cookie || '').split(';').forEach((part) => {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  });
  return out;
}

function isAdmin(req) {
  const authHeader = req.headers.authorization || '';
  const token = (authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '') || parseCookies(req).pf_admin;
  if (!token) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const expected = crypto.createHmac('sha256', adminSecret()).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return data.exp > Date.now();
  } catch (e) {
    return false;
  }
}

function requireAdmin(req, res, next) {
  if (!isAdmin(req)) return res.status(401).json({ error: 'Admin login required.' });
  return next();
}

function setSessionCookie(res) {
  const sessionToken = makeSessionToken();
  res.setHeader('Set-Cookie', 'pf_admin=' + sessionToken + '; HttpOnly; Path=/; Max-Age=' + 7 * 24 * 60 * 60 + '; SameSite=Lax');
  res.locals.sessionToken = sessionToken;
}

app.get('/api/admin/status', (req, res) => {
  res.json({ configured: adminConfigured(), loggedIn: isAdmin(req) });
});

app.post('/api/admin/setup', async (req, res) => {
  if (adminConfigured()) return res.status(400).json({ error: 'Admin password is already set. Use login.' });
  const password = String((req.body || {}).password || '');
  if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  const salt = crypto.randomBytes(16).toString('hex');
  const admin = loadAdmin() || {};
  admin.salt = salt;
  admin.hash = hashPassword(password, salt);
  await writeJson('admin.json', admin);
  setSessionCookie(res);
  res.json({ ok: true, loggedIn: true, token: res.locals.sessionToken || null });
});

app.post('/api/admin/login', (req, res) => {
  if (!adminConfigured()) return res.status(400).json({ error: 'Admin password is not set yet. Create it first.' });
  const password = String((req.body || {}).password || '');
  if (!verifyPassword(password)) return res.status(401).json({ error: 'Wrong password.' });
  setSessionCookie(res);
  res.json({ ok: true, loggedIn: true, token: res.locals.sessionToken || null });
});

app.post('/api/admin/logout', (req, res) => {
  res.setHeader('Set-Cookie', 'pf_admin=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax');
  res.json({ ok: true, loggedIn: false });
});

// ---------- Real email delivery ----------
// Delivery chain, first success wins:
// 1. Web3Forms (set WEB3FORMS_KEY env; free key from https://web3forms.com)
// 2. SMTP via nodemailer (set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS env;
//    for Gmail use a Google App Password)
// 3. FormSubmit (no key; needs one-time activation click in the owner Gmail)
async function tryWeb3Forms({ name, email, subject, message }) {
  const key = process.env.WEB3FORMS_KEY;
  if (!key) return null;
  const r = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    signal: AbortSignal.timeout(15000),
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: key,
      subject: 'New portfolio message from ' + name,
      from_name: name,
      name,
      email,
      message: (subject ? 'Subject: ' + subject + '\n\n' : '') + message,
    }),
  });
  const data = await r.json().catch(() => ({}));
  return r.ok && data.success === true;
}

async function trySmtp({ name, email, subject, message }) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  const nodemailer = require('nodemailer');
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT || 587) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transporter.sendMail({
    from: process.env.SMTP_USER,
    to: OWNER_EMAIL,
    replyTo: email,
    subject: 'New portfolio message from ' + name,
    text: 'Name: ' + name + '\nEmail: ' + email + '\nSubject: ' + (subject || '') + '\n\n' + message,
  });
  return true;
}

async function tryFormSubmit({ name, email, subject, message }) {
  const r = await fetch('https://formsubmit.co/ajax/' + encodeURIComponent(OWNER_EMAIL), {
    method: 'POST',
    signal: AbortSignal.timeout(15000),
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      name,
      email,
      subject: subject || 'Portfolio contact message',
      message,
      _subject: 'New portfolio message from ' + name,
      _template: 'table',
      _captcha: 'false',
    }),
  });
  const data = await r.json().catch(() => ({}));
  return r.ok && data.success !== false && data.success !== 'false';
}

async function sendOwnerEmail(msg) {
  for (const [via, fn] of [['web3forms', tryWeb3Forms], ['smtp', trySmtp], ['formsubmit', tryFormSubmit]]) {
    try {
      const ok = await fn(msg);
      if (ok === true) return { emailed: true, via };
    } catch (e) {
      // try next delivery route
    }
  }
  return { emailed: false, via: null };
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true, name: 'Premium Futuristic 3D Developer Portfolio', version: 'PORTFOLIO-v2.0', storage: storageMode });
});

// Portfolio data: profile, skills, services, projects, timeline (public)
app.get('/api/portfolio', (req, res) => {
  res.json(loadPortfolio());
});

// Update profile (Manage panel, admin only)
app.post('/api/profile', requireAdmin, async (req, res) => {
  const data = loadPortfolio();
  const allowed = ['name', 'title', 'bio', 'tagline', 'email', 'whatsapp', 'phone', 'university', 'rollNo', 'linkedin', 'github', 'fiverr', 'cvUrl', 'aboutIntro', 'aboutBackground', 'approach', 'interests', 'objectives', 'philosophy', 'statExp', 'statProjects', 'statTechs'];
  allowed.forEach((key) => {
    if (typeof req.body[key] === 'string') data.profile[key] = req.body[key];
  });
  await savePortfolio(data);
  res.json(data.profile);
});

// Contact: save to inbox AND email the owner in real time
app.post('/api/contact', async (req, res) => {
  const { name, email, subject, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email and message are required.' });
  }
  const messages = readJson('messages.json', []);
  const contactUser = getUser(req);
  const saved = { id: newId(), userId: contactUser ? contactUser.id : null, name, email, subject: subject || '', message, read: false, createdAt: new Date().toISOString(), emailed: false };
  const mail = await sendOwnerEmail(saved);
  saved.emailed = mail.emailed;
  messages.push(saved);
  await writeJson('messages.json', messages);
  res.status(201).json({
    ok: true,
    id: saved.id,
    emailed: mail.emailed,
    note: mail.emailed
      ? 'Message sent. It has been emailed to Muhammad Ibrar and saved in the inbox.'
      : 'Message saved in the inbox. Email delivery is pending activation or temporarily unavailable.',
  });
});

app.get('/api/messages', requireAdmin, (req, res) => {
  res.json(readJson('messages.json', []));
});

app.post('/api/messages/:id/read', requireAdmin, async (req, res) => {
  const messages = readJson('messages.json', []);
  const item = messages.find((m) => m.id === String(req.params.id));
  if (!item) return res.status(404).json({ error: 'Message not found.' });
  item.read = true;
  await writeJson('messages.json', messages);
  res.json(item);
});

app.delete('/api/messages/:id', requireAdmin, async (req, res) => {
  const messages = readJson('messages.json', []);
  await writeJson('messages.json', messages.filter((m) => m.id !== String(req.params.id)));
  res.json({ ok: true, token: res.locals.sessionToken || null });
});

// Project briefs: visitors can submit, only admin can read
app.post('/api/briefs', async (req, res) => {
  const briefs = readJson('briefs.json', []);
  const saved = { id: newId(), ...req.body, createdAt: new Date().toISOString() };
  briefs.push(saved);
  await writeJson('briefs.json', briefs);
  res.status(201).json(saved);
});

app.get('/api/briefs', requireAdmin, (req, res) => {
  res.json(readJson('briefs.json', []));
});

// Generic upsert/delete helper for portfolio collections (admin only)
async function upsert(collection, body) {
  const data = loadPortfolio();
  const list = data[collection] || [];
  const item = { ...body };
  if (item.id) {
    const index = list.findIndex((x) => String(x.id) === String(item.id));
    if (index >= 0) list[index] = { ...list[index], ...item };
    else list.push(item);
  } else {
    item.id = newId();
    list.push(item);
  }
  data[collection] = list;
  await savePortfolio(data);
  return item;
}

async function removeFrom(collection, id) {
  const data = loadPortfolio();
  data[collection] = (data[collection] || []).filter((x) => String(x.id) !== String(id));
  await savePortfolio(data);
}

app.post('/api/projects', requireAdmin, async (req, res) => res.status(201).json(await upsert('projects', req.body || {})));
app.delete('/api/projects/:id', requireAdmin, async (req, res) => { await removeFrom('projects', req.params.id); res.json({ ok: true, token: res.locals.sessionToken || null }); });

app.post('/api/skills', requireAdmin, async (req, res) => res.status(201).json(await upsert('skills', req.body || {})));
app.delete('/api/skills/:id', requireAdmin, async (req, res) => { await removeFrom('skills', req.params.id); res.json({ ok: true, token: res.locals.sessionToken || null }); });

app.post('/api/services', requireAdmin, async (req, res) => res.status(201).json(await upsert('services', req.body || {})));
app.delete('/api/services/:id', requireAdmin, async (req, res) => { await removeFrom('services', req.params.id); res.json({ ok: true, token: res.locals.sessionToken || null }); });

app.post('/api/timeline', requireAdmin, async (req, res) => res.status(201).json(await upsert('timeline', req.body || {})));
app.delete('/api/timeline/:id', requireAdmin, async (req, res) => { await removeFrom('timeline', req.params.id); res.json({ ok: true, token: res.locals.sessionToken || null }); });


// ---------- Payments: Bank Transfer, JazzCash, Easypaisa ----------
// Orders live in data/payments.json. Merchant credentials and bank details
// live in data/settings.json (admin only, never sent to visitors except the
// public bank details needed to pay). An order becomes Paid only after a
// verified gateway callback with a matching amount, or admin verification
// for bank transfers. A wrong amount goes to Under Review, never Paid.
function loadSettings() {
  const st = readJson('settings.json', {});
  return {
    bank: Object.assign({ bankName: 'NayaPay', accountTitle: 'Muhammad Ibrar', accountNumber: '03064206482', iban: '' }, st.bank || {}),
    jazzcash: Object.assign({ merchantId: '', password: '', salt: '', sandbox: true, walletNumber: '03069789224', walletTitle: 'Younas Ali' }, st.jazzcash || {}),
    easypaisa: Object.assign({ storeId: '', hashKey: '', sandbox: true, walletNumber: '', walletTitle: '' }, st.easypaisa || {}),
  };
}

function loadPayments() { return readJson('payments.json', []); }
function savePayments(list) { return writeJson('payments.json', list); }

function publicBaseUrl(req) {
  return (process.env.PUBLIC_URL || (req.protocol + '://' + req.get('host'))).replace(/\/$/, '');
}

function jazzcashHash(fields, salt) {
  const sorted = Object.keys(fields).filter((k) => k.startsWith('pp_') && k !== 'pp_SecureHash' && fields[k] !== '' && fields[k] != null).sort();
  const data = salt + '&' + sorted.map((k) => fields[k]).join('&');
  return crypto.createHmac('sha256', salt).update(data).digest('hex').toUpperCase();
}

function easypaisaSignature(fields, hashKey) {
  const keys = ['amount', 'emailAddress', 'expiryDate', 'mobileNum', 'orderRefNum', 'paymentMethod', 'postBackURL', 'storeId'];
  const data = hashKey + keys.map((k) => fields[k] || '').join('');
  return crypto.createHash('sha256').update(data).digest('hex');
}

function formatTxnDateTime(d) {
  const p = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
}

async function notifyOwnerPaid(order) {
  try {
    await sendOwnerEmail({
      name: order.name, email: order.email, subject: 'Payment received ' + order.id,
      message: 'Payment received for your portfolio.\nOrder: ' + order.id + '\nService: ' + order.service + '\nAmount: PKR ' + order.amount + '\nMethod: ' + order.method + '\nClient: ' + order.name + ' (' + order.email + ', ' + order.mobile + ')\nTransaction: ' + (order.txnId || 'bank verified'),
    });
  } catch (e) { /* inbox record already saved */ }
}

app.get('/api/payments/methods', (req, res) => {
  const st = loadSettings();
  res.json({
    bank: { enabled: Boolean(st.bank.accountNumber || st.bank.iban), bankName: st.bank.bankName, accountTitle: st.bank.accountTitle, accountNumber: st.bank.accountNumber, iban: st.bank.iban },
    jazzcash: { enabled: Boolean(st.jazzcash.merchantId && st.jazzcash.password && st.jazzcash.salt) || Boolean(st.jazzcash.walletNumber), gateway: Boolean(st.jazzcash.merchantId && st.jazzcash.password && st.jazzcash.salt), sandbox: st.jazzcash.sandbox !== false, walletNumber: st.jazzcash.walletNumber || '', walletTitle: st.jazzcash.walletTitle || '' },
    easypaisa: { enabled: Boolean(st.easypaisa.storeId && st.easypaisa.hashKey) || Boolean(st.easypaisa.walletNumber), gateway: Boolean(st.easypaisa.storeId && st.easypaisa.hashKey), sandbox: st.easypaisa.sandbox !== false, walletNumber: st.easypaisa.walletNumber || '', walletTitle: st.easypaisa.walletTitle || '' },
  });
});

app.post('/api/payments/create', async (req, res) => {
  const { service, amount, name, email, mobile, note, method } = req.body || {};
  const amt = Math.round(Number(amount));
  if (!service || !name || !email || !mobile || !amt || amt < 1) {
    return res.status(400).json({ error: 'Service, amount, name, email and mobile are required.' });
  }
  if (!['bank', 'jazzcash', 'easypaisa'].includes(method)) {
    return res.status(400).json({ error: 'Choose a payment method: bank, jazzcash or easypaisa.' });
  }
  const st = loadSettings();
  const orderUser = getUser(req);
  const order = {
    userId: orderUser ? orderUser.id : null,
    id: 'PF' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase(),
    service: String(service).slice(0, 160), amount: amt, currency: 'PKR', method,
    name: String(name).slice(0, 120), email: String(email).slice(0, 160), mobile: String(mobile).slice(0, 30),
    note: String(note || '').slice(0, 500), status: 'Pending', txnId: '', createdAt: new Date().toISOString(),
    statusToken: crypto.randomBytes(12).toString('hex'),
  };
  const payments = loadPayments();
  payments.push(order);
  await savePayments(payments);
  const base = publicBaseUrl(req);

  if (method === 'bank') {
    if (!st.bank.accountNumber && !st.bank.iban) return res.status(400).json({ error: 'Bank details are not set yet. The owner must add them in Admin > Payment Settings.' });
    return res.status(201).json({ order: { id: order.id, amount: order.amount, status: order.status, statusToken: order.statusToken }, bank: { bankName: st.bank.bankName, accountTitle: st.bank.accountTitle, accountNumber: st.bank.accountNumber, iban: st.bank.iban, reference: order.id } });
  }

  if (method === 'jazzcash') {
    const jc = st.jazzcash;
    if (!jc.merchantId || !jc.password || !jc.salt) {
      if (jc.walletNumber) {
        order.manualWallet = true; await savePayments(payments);
        return res.status(201).json({ order: { id: order.id, amount: order.amount, status: order.status, statusToken: order.statusToken }, wallet: { provider: 'JazzCash', number: jc.walletNumber, title: jc.walletTitle, reference: order.id } });
      }
      return res.status(400).json({ error: 'JazzCash is not set up yet. The owner must add a JazzCash number or merchant credentials in Admin > Payment Settings.' });
    }
    const now = new Date();
    const expiry = new Date(now.getTime() + 60 * 60 * 1000);
    const fields = {
      pp_Version: '1.1', pp_TxnType: 'MWALLET', pp_Language: 'EN',
      pp_MerchantID: jc.merchantId, pp_Password: jc.password,
      pp_TxnRefNo: order.id, pp_Amount: String(amt * 100), pp_TxnCurrency: 'PKR',
      pp_TxnDateTime: formatTxnDateTime(now), pp_BillReference: order.id,
      pp_Description: 'Portfolio payment ' + order.service, pp_TxnExpiryDateTime: formatTxnDateTime(expiry),
      pp_ReturnURL: base + '/api/payments/jazzcash/return',
      ppmpf_1: order.mobile, ppmpf_2: order.email,
    };
    fields.pp_SecureHash = jazzcashHash(fields, jc.salt);
    const action = jc.sandbox !== false
      ? 'https://sandbox.jazzcash.com.pk/CustomerPortal/transactionmanagement/merchantform/'
      : 'https://payments.jazzcash.com.pk/CustomerPortal/transactionmanagement/merchantform/';
    return res.status(201).json({ order: { id: order.id, amount: order.amount, status: order.status, statusToken: order.statusToken }, gateway: { action, fields } });
  }

  const ep = st.easypaisa;
  if (!ep.storeId || !ep.hashKey) {
    if (ep.walletNumber) {
      order.manualWallet = true; await savePayments(payments);
      return res.status(201).json({ order: { id: order.id, amount: order.amount, status: order.status, statusToken: order.statusToken }, wallet: { provider: 'Easypaisa', number: ep.walletNumber, title: ep.walletTitle, reference: order.id } });
    }
    return res.status(400).json({ error: 'Easypaisa is not set up yet. The owner must add an Easypaisa number or store credentials in Admin > Payment Settings.' });
  }
  const expiry = new Date(Date.now() + 60 * 60 * 1000);
  const fields = {
    storeId: ep.storeId, amount: String(amt), postBackURL: base + '/api/payments/easypaisa/return',
    orderRefNum: order.id, expiryDate: formatTxnDateTime(expiry), paymentMethod: 'MA_PAYMENT_METHOD',
    emailAddress: order.email, mobileNum: order.mobile,
  };
  fields.signature = easypaisaSignature(fields, ep.hashKey);
  const action = ep.sandbox !== false
    ? 'https://easypaystg.easypaisa.com.pk/easypay/Index.jsf'
    : 'https://easypay.easypaisa.com.pk/easypay/Index.jsf';
  return res.status(201).json({ order: { id: order.id, amount: order.amount, status: order.status, statusToken: order.statusToken }, gateway: { action, fields } });
});

function findOrder(id) {
  const payments = loadPayments();
  const order = payments.find((p) => p.id === String(id));
  return { payments, order };
}

app.get('/api/payments/:id/public-status', (req, res) => {
  const { order } = findOrder(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  res.json({ id: order.id, amount: order.amount, method: order.method, status: order.status, service: order.service });
});

app.get('/api/payments/:id/status', (req, res) => {
  const { order } = findOrder(req.params.id);
  if (!order || order.statusToken !== String(req.query.token || '')) return res.status(404).json({ error: 'Order not found.' });
  res.json({ id: order.id, amount: order.amount, method: order.method, status: order.status, service: order.service, txnId: order.txnId || '' });
});

app.post('/api/payments/:id/claim-paid', async (req, res) => {
  const { payments, order } = findOrder(req.params.id);
  if (!order || order.statusToken !== String((req.body || {}).token || '')) return res.status(404).json({ error: 'Order not found.' });
  if (order.method !== 'bank' && !order.manualWallet) return res.status(400).json({ error: 'Only bank transfer and manual wallet orders can be claimed this way.' });
  order.status = 'Awaiting Verification';
  order.txnId = String((req.body || {}).txnRef || '').slice(0, 80);
  await savePayments(payments);
  res.json({ id: order.id, status: order.status });
});

async function finishGatewayOrder(order, payments, paid, txnId, paidAmountPkr) {
  if (paid && paidAmountPkr === order.amount) {
    order.status = 'Paid';
    order.txnId = txnId || order.txnId;
    order.paidAt = new Date().toISOString();
    await savePayments(payments);
    await notifyOwnerPaid(order);
  } else if (paid) {
    order.status = 'Under Review';
    order.txnId = txnId || order.txnId;
    await savePayments(payments);
  } else {
    order.status = 'Failed';
    await savePayments(payments);
  }
}

app.post('/api/payments/jazzcash/return', async (req, res) => {
  const body = req.body || {};
  const { payments, order } = findOrder(body.pp_TxnRefNo || body.pp_BillReference);
  if (!order) return res.redirect('/?payment=unknown#pay');
  const st = loadSettings();
  const received = String(body.pp_SecureHash || '').toUpperCase();
  const expected = jazzcashHash(body, st.jazzcash.salt).toUpperCase();
  const hashOk = received.length === expected.length && crypto.timingSafeEqual(Buffer.from(received), Buffer.from(expected));
  const paid = hashOk && String(body.pp_ResponseCode) === '000';
  await finishGatewayOrder(order, payments, paid, body.pp_RetreivalReferenceNo || body.pp_TxnRefNo, Math.round(Number(body.pp_Amount || 0) / 100));
  res.redirect('/?payment=' + order.id + '&token=' + order.statusToken + '#pay');
});

app.post('/api/payments/easypaisa/return', async (req, res) => {
  const body = req.body || {};
  const { payments, order } = findOrder(body.orderRefNum);
  if (!order) return res.redirect('/?payment=unknown#pay');
  const st = loadSettings();
  const status = String(body.status || body.transactionStatus || '');
  const paid = /success|paid|completed/i.test(status);
  await finishGatewayOrder(order, payments, paid, body.transactionId || body.txnId || '', Math.round(Number(body.amount || body.transactionAmount || 0)));
  res.redirect('/?payment=' + order.id + '&token=' + order.statusToken + '#pay');
});

// Admin payment management
app.get('/api/payments', requireAdmin, (req, res) => res.json(loadPayments().slice().reverse()));

app.post('/api/payments/:id/verify', requireAdmin, async (req, res) => {
  const { payments, order } = findOrder(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  order.status = 'Paid';
  order.paidAt = new Date().toISOString();
  await savePayments(payments);
  await notifyOwnerPaid(order);
  res.json(order);
});

app.post('/api/payments/:id/reject', requireAdmin, async (req, res) => {
  const { payments, order } = findOrder(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  order.status = 'Failed';
  await savePayments(payments);
  res.json(order);
});

app.get('/api/settings/payments', requireAdmin, (req, res) => {
  const st = loadSettings();
  res.json({
    bank: st.bank,
    jazzcash: { merchantId: st.jazzcash.merchantId, sandbox: st.jazzcash.sandbox !== false, hasPassword: Boolean(st.jazzcash.password), hasSalt: Boolean(st.jazzcash.salt), walletNumber: st.jazzcash.walletNumber || '', walletTitle: st.jazzcash.walletTitle || '' },
    easypaisa: { storeId: st.easypaisa.storeId, sandbox: st.easypaisa.sandbox !== false, hasHashKey: Boolean(st.easypaisa.hashKey), walletNumber: st.easypaisa.walletNumber || '', walletTitle: st.easypaisa.walletTitle || '' },
  });
});

app.post('/api/settings/payments', requireAdmin, async (req, res) => {
  const st = loadSettings();
  const b = req.body || {};
  if (b.bank) ['bankName', 'accountTitle', 'accountNumber', 'iban'].forEach((k) => { if (typeof b.bank[k] === 'string') st.bank[k] = b.bank[k].trim(); });
  if (b.jazzcash) {
    if (typeof b.jazzcash.merchantId === 'string') st.jazzcash.merchantId = b.jazzcash.merchantId.trim();
    if (b.jazzcash.password) st.jazzcash.password = String(b.jazzcash.password);
    if (b.jazzcash.salt) st.jazzcash.salt = String(b.jazzcash.salt);
    if (typeof b.jazzcash.sandbox === 'boolean') st.jazzcash.sandbox = b.jazzcash.sandbox;
    if (typeof b.jazzcash.walletNumber === 'string') st.jazzcash.walletNumber = b.jazzcash.walletNumber.trim();
    if (typeof b.jazzcash.walletTitle === 'string') st.jazzcash.walletTitle = b.jazzcash.walletTitle.trim();
  }
  if (b.easypaisa) {
    if (typeof b.easypaisa.storeId === 'string') st.easypaisa.storeId = b.easypaisa.storeId.trim();
    if (b.easypaisa.hashKey) st.easypaisa.hashKey = String(b.easypaisa.hashKey);
    if (typeof b.easypaisa.sandbox === 'boolean') st.easypaisa.sandbox = b.easypaisa.sandbox;
    if (typeof b.easypaisa.walletNumber === 'string') st.easypaisa.walletNumber = b.easypaisa.walletNumber.trim();
    if (typeof b.easypaisa.walletTitle === 'string') st.easypaisa.walletTitle = b.easypaisa.walletTitle.trim();
  }
  await writeJson('settings.json', st);
  res.json({ ok: true, token: res.locals.sessionToken || null });
});


// ---------- User accounts ----------
function loadUsers() { return readJson('users.json', []); }
function saveUsers(list) { return writeJson('users.json', list); }
function publicUser(u) { return { id: u.id, name: u.name, email: u.email, mobile: u.mobile || '', createdAt: u.createdAt }; }
function makeUserToken(user) {
  const payload = Buffer.from(JSON.stringify({ uid: user.id, tv: user.tokenVersion || 0, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })).toString('base64url');
  const sig = crypto.createHmac('sha256', adminSecret()).update('user:' + payload).digest('base64url');
  return payload + '.' + sig;
}
function getUser(req) {
  const authHeader = req.headers.authorization || '';
  const token = (authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '') || parseCookies(req).pf_user;
  if (!token) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = crypto.createHmac('sha256', adminSecret()).update('user:' + payload).digest('base64url');
  const a = Buffer.from(sig); const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data.exp || data.exp <= Date.now()) return null;
    const user = loadUsers().find((u) => u.id === data.uid);
    if (!user || (user.tokenVersion || 0) !== (data.tv || 0)) return null;
    return user;
  } catch (e) { return null; }
}
function requireUser(req, res, next) {
  const user = getUser(req);
  if (!user) return res.status(401).json({ error: 'Login required.' });
  req.user = user;
  return next();
}
function setUserCookie(res, user) {
  const token = makeUserToken(user);
  res.setHeader('Set-Cookie', 'pf_user=' + token + '; HttpOnly; Path=/; Max-Age=' + 7 * 24 * 60 * 60 + '; SameSite=Lax');
  return token;
}
function verifyUserPassword(user, password) {
  if (!user || !user.salt || !user.hash) return false;
  const candidate = Buffer.from(hashPassword(password, user.salt), 'hex');
  const stored = Buffer.from(user.hash, 'hex');
  return candidate.length === stored.length && crypto.timingSafeEqual(candidate, stored);
}

app.post('/api/auth/register', async (req, res) => {
  const name = String((req.body || {}).name || '').trim().slice(0, 120);
  const email = String((req.body || {}).email || '').trim().toLowerCase().slice(0, 200);
  const password = String((req.body || {}).password || '');
  const mobile = String((req.body || {}).mobile || '').trim().slice(0, 30);
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ error: 'Name and a valid email are required.' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  const users = loadUsers();
  if (users.some((u) => u.email === email)) return res.status(409).json({ error: 'An account with this email already exists. Please login.' });
  const salt = crypto.randomBytes(16).toString('hex');
  const user = { id: newId(), name, email, mobile, salt, hash: hashPassword(password, salt), tokenVersion: 0, createdAt: new Date().toISOString() };
  users.push(user); await saveUsers(users);
  const token = setUserCookie(res, user);
  res.status(201).json({ ok: true, user: publicUser(user), token });
});

app.post('/api/auth/login', (req, res) => {
  const email = String((req.body || {}).email || '').trim().toLowerCase();
  const password = String((req.body || {}).password || '');
  const user = loadUsers().find((u) => u.email === email);
  if (!verifyUserPassword(user, password)) return res.status(401).json({ error: 'Wrong email or password.' });
  const token = setUserCookie(res, user);
  res.json({ ok: true, user: publicUser(user), token });
});

app.post('/api/auth/google', async (req, res) => {
  const credential = String((req.body || {}).credential || '');
  const clientId = process.env.GOOGLE_CLIENT_ID || '572625044255-di5cti1u65e7n13c44cnjufatus372pd.apps.googleusercontent.com';
  if (!credential) return res.status(400).json({ error: 'Google credential missing.' });
  let info;
  try {
    const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(credential));
    info = await r.json().catch(() => ({}));
    if (!r.ok) return res.status(401).json({ error: 'Google login could not be verified.' });
  } catch (e) {
    return res.status(502).json({ error: 'Google verification is unavailable right now. Please try again.' });
  }
  if (!info || info.aud !== clientId) return res.status(401).json({ error: 'Google login could not be verified for this website.' });
  if (String(info.email_verified) !== 'true' || !info.email) return res.status(401).json({ error: 'Your Google email is not verified.' });
  const email = String(info.email).trim().toLowerCase();
  const users = loadUsers();
  let user = users.find((u) => u.googleSub && u.googleSub === info.sub) || users.find((u) => u.email === email);
  if (!user) {
    const salt = crypto.randomBytes(16).toString('hex');
    user = { id: newId(), name: String(info.name || email.split('@')[0]).slice(0, 120), email, mobile: '', salt, hash: hashPassword(crypto.randomBytes(24).toString('hex'), salt), tokenVersion: 0, googleSub: info.sub, provider: 'google', createdAt: new Date().toISOString() };
    users.push(user);
    await saveUsers(users);
  } else if (!user.googleSub) {
    user.googleSub = info.sub;
    await saveUsers(users);
  }
  const token = setUserCookie(res, user);
  res.json({ ok: true, user: publicUser(user), token });
});

app.post('/api/auth/logout', async (req, res) => {
  const user = getUser(req);
  if (user) {
    const users = loadUsers();
    const stored = users.find((u) => u.id === user.id);
    if (stored) { stored.tokenVersion = (stored.tokenVersion || 0) + 1; await saveUsers(users); }
  }
  res.setHeader('Set-Cookie', 'pf_user=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax');
  res.json({ ok: true });
});

app.get('/api/auth/me', requireUser, (req, res) => res.json({ user: publicUser(req.user) }));

app.patch('/api/auth/profile', requireUser, async (req, res) => {
  const users = loadUsers();
  const stored = users.find((u) => u.id === req.user.id);
  if (!stored) return res.status(404).json({ error: 'User not found.' });
  const name = String((req.body || {}).name || '').trim().slice(0, 120);
  const mobile = String((req.body || {}).mobile || '').trim().slice(0, 30);
  if (name) stored.name = name;
  stored.mobile = mobile;
  await saveUsers(users);
  res.json({ user: publicUser(stored) });
});

function publicOrder(o) {
  return { id: o.id, service: o.service, amount: o.amount, currency: o.currency || 'PKR', method: o.method, status: o.status, txnId: o.txnId || '', createdAt: o.createdAt, paidAt: o.paidAt || null, statusToken: o.statusToken, manualWallet: Boolean(o.manualWallet) };
}

app.get('/api/my/orders', requireUser, (req, res) => {
  const mine = loadPayments().filter((o) => o.userId === req.user.id || String(o.email || '').toLowerCase() === req.user.email);
  res.json(mine.slice().reverse().map(publicOrder));
});

app.post('/api/my/orders/claim', requireUser, async (req, res) => {
  const ref = String((req.body || {}).ref || (req.body || {}).orderId || '').trim();
  const email = String((req.body || {}).email || '').trim().toLowerCase();
  const payments = loadPayments();
  const order = payments.find((o) => o.id === ref);
  if (!order || String(order.email || '').toLowerCase() !== email) return res.status(404).json({ error: 'No order found with that Order ID and email.' });
  order.userId = req.user.id;
  await savePayments(payments);
  res.json({ ok: true, order: publicOrder(order) });
});

app.get('/api/my/messages', requireUser, (req, res) => {
  const mine = readJson('messages.json', []).filter((m) => m.userId === req.user.id || String(m.email || '').toLowerCase() === req.user.email);
  res.json(mine.slice().reverse().map((m) => ({ id: m.id, subject: m.subject || '', message: m.message, emailed: Boolean(m.emailed), read: Boolean(m.read), createdAt: m.createdAt })));
});

// ---------- Admin analytics dashboard ----------
app.get('/api/admin/dashboard', requireAdmin, (req, res) => {
  const messages = readJson('messages.json', []);
  const payments = loadPayments();
  const users = loadUsers();
  const days = [];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
    days.push({ date: d.toISOString().slice(0, 10), label: d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }), messages: 0, orders: 0, revenue: 0, emailed: 0, emailFailed: 0 });
  }
  const byDate = {}; days.forEach((d) => { byDate[d.date] = d; });
  messages.forEach((m) => {
    const key = String(m.createdAt || '').slice(0, 10);
    if (byDate[key]) { byDate[key].messages += 1; if (m.emailed) byDate[key].emailed += 1; else byDate[key].emailFailed += 1; }
  });
  const byStatus = {}; const byMethod = {};
  let revenue = 0; let paidCount = 0;
  payments.forEach((o) => {
    const key = String(o.createdAt || '').slice(0, 10);
    if (byDate[key]) byDate[key].orders += 1;
    byStatus[o.status] = (byStatus[o.status] || 0) + 1;
    byMethod[o.method] = (byMethod[o.method] || 0) + 1;
    if (o.status === 'Paid') {
      revenue += Number(o.amount || 0); paidCount += 1;
      const pkey = String(o.paidAt || o.createdAt || '').slice(0, 10);
      if (byDate[pkey]) byDate[pkey].revenue += Number(o.amount || 0);
    }
  });
  const activity = []
    .concat(messages.map((m) => ({ type: 'message', at: m.createdAt, title: 'Message from ' + (m.name || 'Visitor'), detail: (m.subject || m.message || '').slice(0, 90) })))
    .concat(payments.map((o) => ({ type: 'order', at: o.paidAt || o.createdAt, title: 'Order ' + o.id + ' · ' + o.status, detail: (o.service || '') + ' · PKR ' + o.amount + ' · ' + o.method })))
    .sort((a, b) => String(b.at || '').localeCompare(String(a.at || ''))).slice(0, 12);
  res.json({
    kpis: {
      totalMessages: messages.length,
      unreadMessages: messages.filter((m) => !m.read).length,
      totalOrders: payments.length,
      pendingOrders: payments.filter((o) => ['Pending', 'Awaiting Verification', 'Under Review'].includes(o.status)).length,
      paidOrders: paidCount,
      revenue,
      totalUsers: users.length,
      emailsDelivered: messages.filter((m) => m.emailed).length,
      emailsFailed: messages.filter((m) => !m.emailed).length,
    },
    series14: days,
    byStatus,
    byMethod,
    recentActivity: activity,
  });
});

app.post('/api/messages/:id/resend', requireAdmin, async (req, res) => {
  const messages = readJson('messages.json', []);
  const item = messages.find((m) => m.id === String(req.params.id));
  if (!item) return res.status(404).json({ error: 'Message not found.' });
  const mail = await sendOwnerEmail(item);
  item.emailed = mail.emailed;
  await writeJson('messages.json', messages);
  res.json({ ok: true, emailed: mail.emailed, via: mail.via });
});

app.post('/api/payments/:id/status', requireAdmin, async (req, res) => {
  const { payments, order } = findOrder(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  const status = String((req.body || {}).status || '');
  if (!['Paid', 'Under Review', 'Failed', 'Awaiting Verification', 'Pending'].includes(status)) return res.status(400).json({ error: 'Invalid status.' });
  order.status = status;
  if (status === 'Paid') { order.paidAt = new Date().toISOString(); await savePayments(payments); await notifyOwnerPaid(order); }
  else await savePayments(payments);
  res.json(order);
});

initStorage().catch((err) => {
  console.error('Postgres storage init failed, falling back to file storage:', err.message);
  storageMode = 'file';
}).then(() => {
app.listen(PORT, () => {
  console.log(`Premium Futuristic 3D Developer Portfolio running at http://localhost:${PORT}`);
  console.log(adminConfigured() ? 'Admin login is configured.' : 'Admin password not set yet: open the site, click Admin, and create your password.');
  console.log('Press Ctrl + C to stop.');
});
});
