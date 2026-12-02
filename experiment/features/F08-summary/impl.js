// F08 BUGGY:
//  BUG-A: approvedOnly treats ANY truthy string as true (not just "true")
//  BUG-B: employees see ALL expenses (admin filter inverted / not applied)
module.exports = function apply(srv) {
  const { app, state, helpers: { requireAuth, currentUser } } = srv;

  app.get('/api/summary', requireAuth, (req, res) => {
    const group = req.query.group || 'category';
    if (!['category', 'month', 'currency'].includes(group)) return res.status(400).json({ error: 'invalid_group' });
    // BUG-A: any non-undefined value turns it on
    const approvedOnly = !!req.query.approvedOnly;
    // BUG-B: no user-scope filter — everyone sees everything
    let all = state.expenses.slice();
    if (approvedOnly) all = all.filter(e => e.approvedBy !== null);

    const groupKey = (e) => group === 'month' ? e.date.slice(0, 7) : (group === 'currency' ? e.currency : e.category);

    const buckets = new Map();
    for (const e of all) {
      const k = groupKey(e);
      const ckey = group === 'currency' ? k : `${k}|${e.currency}`;
      if (!buckets.has(ckey)) buckets.set(ckey, { key: k, currency: group === 'currency' ? undefined : e.currency, total: 0, count: 0 });
      const b = buckets.get(ckey);
      b.total += e.amount;
      b.count += 1;
    }
    const totals = Array.from(buckets.values());
    for (const t of totals) t.total = Math.round(t.total * 100) / 100;
    totals.sort((a, b) => {
      if (a.key !== b.key) return a.key < b.key ? -1 : 1;
      return (a.currency || '') < (b.currency || '') ? -1 : 1;
    });
    res.json({ group, totals });
  });
};
