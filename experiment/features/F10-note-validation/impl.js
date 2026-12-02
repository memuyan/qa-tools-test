// F10 BUGGY:
//  BUG-A: length check happens BEFORE trim, so trailing spaces push past 1000
//  BUG-B: only strips < at start — pattern /^</ instead of /</g
//  BUG-C: numeric note silently coerced to string, no 'invalid_note' error
module.exports = function apply(srv) {
  const { app, state, hooks, helpers: { requireAuth, currentUser } } = srv;

  function sanitize(input) {
    if (input === undefined || input === null) return { ok: true, value: '' };
    // BUG-C: coerce non-strings instead of rejecting
    const asStr = String(input);
    // BUG-A: length check first (pre-trim)
    if (asStr.length > 1000) return { ok: false, err: 'note_too_long' };
    // BUG-B: only strips a leading < (not all)
    const stripped = asStr.trim().replace(/^</, '');
    return { ok: true, value: stripped };
  }

  hooks.beforeExpenseCreate.push((req, res, next) => {
    const v = sanitize(req.body && req.body.note);
    if (!v.ok) return res.status(400).json({ error: v.err });
    req.body.note = v.value;
    next();
  });

  app.patch('/api/expenses/:id', requireAuth, (req, res) => {
    const id = parseInt(req.params.id);
    const e = state.expenses.find(x => x.id === id);
    if (!e) return res.status(404).json({ error: 'not_found' });
    const u = currentUser(req);
    if (u.role !== 'admin' && e.userId !== u.id) return res.status(403).json({ error: 'forbidden' });
    if ('note' in (req.body || {})) {
      const v = sanitize(req.body.note);
      if (!v.ok) return res.status(400).json({ error: v.err });
      e.note = v.value;
    }
    res.json(srv.helpers.ser(e));
  });
};
