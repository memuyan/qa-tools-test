// F02 BUGGY:
//  BUG-A: scheme regex is too permissive — allows anything containing "http" (e.g., "foohttp://x")
//  BUG-B: PATCH does NOT clear receiptUrl when empty-string passed (stays as previous value)
module.exports = function apply(srv) {
  const { app, state, hooks, helpers: { requireAuth, currentUser, ser } } = srv;

  function validateReceipt(val) {
    if (val === undefined || val === null || val === '') return { ok: true, value: null };
    if (typeof val !== 'string') return { ok: false, err: 'invalid_receipt_url' };
    if (val.length > 500) return { ok: false, err: 'receipt_url_too_long' };
    // BUG-A: non-anchored, case-insensitive — accepts anything CONTAINING "http"
    if (!/https?:\/\//i.test(val)) return { ok: false, err: 'invalid_receipt_url' };
    return { ok: true, value: val };
  }

  hooks.beforeExpenseCreate.push((req, res, next) => {
    const v = validateReceipt(req.body && req.body.receiptUrl);
    if (!v.ok) return res.status(400).json({ error: v.err });
    req.body.__receiptUrl = v.value;
    next();
  });

  hooks.afterExpenseCreate.push((e, req) => {
    e.receiptUrl = req.body.__receiptUrl ?? null;
  });

  hooks.serializeExpense = (e) => ({
    id: e.id, userId: e.userId, amount: e.amount, currency: e.currency,
    category: e.category, note: e.note, date: e.date, approvedBy: e.approvedBy,
    createdAt: e.createdAt, receiptUrl: e.receiptUrl ?? null,
  });

  app.patch('/api/expenses/:id', requireAuth, (req, res) => {
    const id = parseInt(req.params.id);
    const e = state.expenses.find(x => x.id === id);
    if (!e) return res.status(404).json({ error: 'not_found' });
    const u = currentUser(req);
    if (u.role !== 'admin' && e.userId !== u.id) return res.status(403).json({ error: 'forbidden' });
    if ('receiptUrl' in (req.body || {})) {
      const v = validateReceipt(req.body.receiptUrl);
      if (!v.ok) return res.status(400).json({ error: v.err });
      // BUG-B: don't set to null when the input was empty/null — skip the write
      if (v.value !== null) e.receiptUrl = v.value;
    }
    res.json(srv.helpers.ser(e));
  });
};
