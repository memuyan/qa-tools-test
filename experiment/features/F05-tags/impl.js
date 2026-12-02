// F05 BUGGY:
//  BUG-A: no dedup (stores duplicates)
//  BUG-B: tag regex allows uppercase (missing i-flag... wait, we don't lowercase first, we accept mixed case as-is)
//  BUG-C: too-many-tags check uses ">5" INSTEAD of counting non-empty — empty strings DO count
module.exports = function apply(srv) {
  const { app, state, hooks, helpers: { requireAuth, currentUser, ser } } = srv;

  function validateTags(input) {
    if (input === undefined) return { ok: true, value: [] };
    if (!Array.isArray(input)) return { ok: false, err: 'invalid_tags' };
    // BUG-C: check BEFORE filtering empties — [t1,'',t2,'',t3,'',t4] (4 real tags) looks like 7
    if (input.length > 5) return { ok: false, err: 'too_many_tags' };
    const normalized = [];
    for (const raw of input) {
      if (typeof raw !== 'string') return { ok: false, err: 'invalid_tag_type' };
      // BUG-B: no lowercase, allow A-Z in regex
      const t = raw.trim();
      if (t === '') continue;
      if (t.length > 20) return { ok: false, err: 'tag_too_long' };
      if (!/^[a-zA-Z0-9-]+$/.test(t)) return { ok: false, err: 'invalid_tag_chars' };
      // BUG-A: no dedup
      normalized.push(t);
    }
    return { ok: true, value: normalized };
  }

  hooks.beforeExpenseCreate.push((req, res, next) => {
    const v = validateTags(req.body && req.body.tags);
    if (!v.ok) return res.status(400).json({ error: v.err });
    req.body.__tags = v.value;
    next();
  });

  hooks.afterExpenseCreate.push((e, req) => {
    e.tags = req.body.__tags || [];
  });

  hooks.serializeExpense = (e) => ({
    id: e.id, userId: e.userId, amount: e.amount, currency: e.currency,
    category: e.category, note: e.note, date: e.date, approvedBy: e.approvedBy,
    createdAt: e.createdAt, tags: e.tags || [],
  });

  app.patch('/api/expenses/:id', requireAuth, (req, res) => {
    const id = parseInt(req.params.id);
    const e = state.expenses.find(x => x.id === id);
    if (!e) return res.status(404).json({ error: 'not_found' });
    const u = currentUser(req);
    if (u.role !== 'admin' && e.userId !== u.id) return res.status(403).json({ error: 'forbidden' });
    if ('tags' in (req.body || {})) {
      const v = validateTags(req.body.tags);
      if (!v.ok) return res.status(400).json({ error: v.err });
      e.tags = v.value;
    }
    res.json(srv.helpers.ser(e));
  });
};
