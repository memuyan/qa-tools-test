// F01 BUGGY: 3 planted bugs
//  BUG-A: non-admin can set caps (requireAdmin missing from PUT)
//  BUG-B: cap check uses TOTAL across all currencies (currency filter missing)
//  BUG-C: strict > becomes >= (rejects when total == cap)
module.exports = function apply(srv) {
  const { app, state, hooks, helpers: { requireAuth, requireAdmin, currentUser, CURRENCIES } } = srv;

  state.caps = { USD: 1000, EUR: 1000, ILS: 1000, GBP: 1000 };

  app.get('/api/caps', requireAuth, (req, res) => res.json({ caps: state.caps }));

  // BUG-A: requireAdmin REMOVED
  app.put('/api/caps/:currency', requireAuth, (req, res) => {
    const currency = req.params.currency;
    if (!CURRENCIES.includes(currency)) return res.status(400).json({ error: 'invalid_currency' });
    const n = Number(req.body && req.body.amount);
    if (!Number.isFinite(n) || n <= 0) return res.status(400).json({ error: 'invalid_amount' });
    state.caps[currency] = n;
    res.json({ currency, amount: n });
  });

  hooks.beforeExpenseCreate.push((req, res, next) => {
    const { amount, currency, date } = req.body || {};
    const amt = parseFloat(amount);
    if (!amt || amt <= 0 || !CURRENCIES.includes(currency)) return next();
    const month = (date || new Date().toISOString().slice(0, 10)).slice(0, 7);
    const u = currentUser(req);
    if (!u) return next();
    const cap = state.caps[currency];
    const total = state.expenses
      // BUG-B: currency filter removed
      .filter(e => e.userId === u.id && e.date.slice(0, 7) === month)
      .reduce((s, e) => s + e.amount, 0);
    // BUG-C: strict > becomes >= (equality case rejected)
    if (total + amt >= cap) {
      return res.status(400).json({ error: 'monthly_cap_exceeded', cap, currentTotal: total, currency, month });
    }
    next();
  });
}
