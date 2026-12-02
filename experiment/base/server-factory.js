// Base factory. Features can:
//   - Register new routes on `app`
//   - Install pre-hooks via srv.hooks.beforeExpenseCreate.push(fn) — fn(req,res,next); call next() to proceed, or send a response to short-circuit.
//   - Modify expense serialization via srv.hooks.serializeExpense = fn
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const path = require('path');

function createBase({ port = 3100, publicDir = path.join(__dirname, 'public') } = {}) {
  const app = express();
  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(session({
    secret: 'dev-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', secure: false, maxAge: 1000 * 60 * 60 * 24 },
  }));
  app.use(express.static(publicDir));

  const users = [];
  const expenses = [];
  const state = { users, expenses, nextUserId: 1, nextExpenseId: 1 };
  const hooks = {
    beforeExpenseCreate: [],   // array of (req,res,next) — return response or call next()
    serializeExpense: null,    // fn(e) => obj (replaces default)
    afterExpenseCreate: [],    // fn(e, req) — side effects
    beforeLogin: [],           // fn(req,res,next,user)
  };

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const CATEGORIES = ['food', 'travel', 'office', 'equipment', 'other'];
  const CURRENCIES = ['USD', 'EUR', 'ILS', 'GBP'];

  function requireAuth(req, res, next) {
    if (!req.session.userId) return res.status(401).json({ error: 'not_authenticated' });
    next();
  }
  function requireAdmin(req, res, next) {
    const u = users.find(x => x.id === req.session.userId);
    if (!u || u.role !== 'admin') return res.status(403).json({ error: 'admin_only' });
    next();
  }
  function currentUser(req) { return users.find(u => u.id === req.session.userId); }

  function defaultSerialize(e) {
    return { id: e.id, userId: e.userId, amount: e.amount, currency: e.currency, category: e.category, note: e.note, date: e.date, approvedBy: e.approvedBy, createdAt: e.createdAt };
  }
  function ser(e) { return hooks.serializeExpense ? hooks.serializeExpense(e) : defaultSerialize(e); }

  app.post('/api/signup', async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !EMAIL_RE.test(email)) return res.status(400).json({ error: 'invalid_email' });
    if (!password || password.length < 8) return res.status(400).json({ error: 'weak_password' });
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) return res.status(409).json({ error: 'email_taken' });
    const passHash = await bcrypt.hash(password, 8);
    const role = users.length === 0 ? 'admin' : 'employee';
    const user = { id: state.nextUserId++, email: email.toLowerCase(), passHash, role, createdAt: new Date().toISOString(), active: true };
    users.push(user);
    req.session.userId = user.id;
    res.json({ id: user.id, email: user.email, role: user.role });
  });

  app.post('/api/login', async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'missing_fields' });
    const u = users.find(x => x.email.toLowerCase() === (email || '').toLowerCase());
    if (!u) return res.status(401).json({ error: 'invalid_creds' });
    const ok = await bcrypt.compare(password, u.passHash);
    if (!ok) return res.status(401).json({ error: 'invalid_creds' });
    for (const fn of hooks.beforeLogin) {
      let short = false;
      await new Promise(r => fn(req, res, () => { r(); }, u, () => { short = true; r(); }));
      if (short) return;
    }
    req.session.userId = u.id;
    res.json({ id: u.id, email: u.email, role: u.role });
  });

  app.post('/api/logout', (req, res) => {
    req.session.destroy(() => res.json({ ok: true }));
  });

  app.get('/api/me', requireAuth, (req, res) => {
    const u = currentUser(req);
    res.json({ id: u.id, email: u.email, role: u.role });
  });

  app.post('/api/expenses', requireAuth, async (req, res) => {
    for (const fn of hooks.beforeExpenseCreate) {
      await new Promise((resolve) => {
        fn(req, res, () => { resolve(); });
        setImmediate(() => { if (res.headersSent) { resolve(); } });
      });
      if (res.headersSent) return;
    }
    const { amount, currency, category, note = '', date } = req.body || {};
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) return res.status(400).json({ error: 'invalid_amount' });
    if (!CURRENCIES.includes(currency)) return res.status(400).json({ error: 'invalid_currency' });
    if (!CATEGORIES.includes(category)) return res.status(400).json({ error: 'invalid_category' });
    const u = currentUser(req);
    const e = { id: state.nextExpenseId++, userId: u.id, amount: amt, currency, category, note: String(note), date: date || new Date().toISOString().slice(0, 10), approvedBy: null, createdAt: new Date().toISOString() };
    state.expenses.push(e);
    for (const fn of hooks.afterExpenseCreate) fn(e, req);
    res.json(ser(e));
  });

  app.get('/api/expenses', requireAuth, (req, res) => {
    const u = currentUser(req);
    let list = u.role === 'admin' ? state.expenses : state.expenses.filter(e => e.userId === u.id);
    res.json({ expenses: list.map(ser) });
  });

  app.get('/api/expenses/:id', requireAuth, (req, res) => {
    const id = parseInt(req.params.id);
    const e = state.expenses.find(x => x.id === id);
    if (!e) return res.status(404).json({ error: 'not_found' });
    const u = currentUser(req);
    if (u.role !== 'admin' && e.userId !== u.id) return res.status(403).json({ error: 'forbidden' });
    res.json(ser(e));
  });

  app.post('/api/expenses/:id/approve', requireAuth, requireAdmin, (req, res) => {
    const id = parseInt(req.params.id);
    const e = state.expenses.find(x => x.id === id);
    if (!e) return res.status(404).json({ error: 'not_found' });
    e.approvedBy = req.session.userId;
    res.json(ser(e));
  });

  return { app, state, users, expenses, hooks, helpers: { requireAuth, requireAdmin, currentUser, EMAIL_RE, CATEGORIES, CURRENCIES, bcrypt, ser }, port, listen() { return new Promise(resolve => { const srv = app.listen(port, () => { console.log(`[server] :${port}`); resolve(srv); }); }); } };
}

module.exports = { createBase };
