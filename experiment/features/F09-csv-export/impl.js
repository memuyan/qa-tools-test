// F09 BUGGY:
//  BUG-A: CSV escape — embedded " is NOT doubled (produces broken CSV)
//  BUG-B: column order swaps category and note
//  BUG-C: no requireAdmin — any authenticated user can download
module.exports = function apply(srv) {
  const { app, state, helpers: { requireAuth, requireAdmin, currentUser } } = srv;

  function csvField(v) {
    const s = v === null || v === undefined ? '' : String(v);
    // BUG-A: only wrap, don't double embedded quotes
    if (/[,"\n\r]/.test(s)) return '"' + s + '"';
    return s;
  }

  // BUG-C: no requireAdmin
  app.get('/api/expenses.csv', requireAuth, (req, res) => {
    const status = req.query.status;
    if (status !== undefined && !['approved', 'pending'].includes(status)) return res.status(400).json({ error: 'invalid_status' });
    let list = [...state.expenses].sort((a, b) => a.id - b.id);
    if (status === 'approved') list = list.filter(e => e.approvedBy !== null);
    if (status === 'pending') list = list.filter(e => e.approvedBy === null);
    // BUG-B: swapped order of category and note
    const rows = [['id','userId','userEmail','amount','currency','note','category','date','status']];
    for (const e of list) {
      const owner = state.users.find(u => u.id === e.userId);
      rows.push([e.id, e.userId, owner ? owner.email : '', e.amount, e.currency, e.note || '', e.category, e.date, e.approvedBy !== null ? 'approved' : 'pending']);
    }
    const csv = rows.map(r => r.map(csvField).join(',')).join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="expenses.csv"');
    res.status(200).send(csv);
  });
};
