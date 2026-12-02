// F04 BUGGY:
//  BUG-A: per >100 accepted (upper bound missing)
//  BUG-B: page beyond last returns 404 instead of empty 200
//  BUG-C: totalPages for total=0 is 0 (not 1 as spec requires)
module.exports = function apply(srv) {
  const { app, state, helpers: { requireAuth, currentUser, ser } } = srv;

  app._router.stack = app._router.stack.filter(l => !(l.route && l.route.path === '/api/expenses' && l.route.methods && l.route.methods.get));

  app.get('/api/expenses', requireAuth, (req, res) => {
    const pageRaw = req.query.page === undefined ? '1' : String(req.query.page);
    const perRaw = req.query.per === undefined ? '20' : String(req.query.per);
    if (!/^\d+$/.test(pageRaw) || parseInt(pageRaw) < 1) return res.status(400).json({ error: 'invalid_page' });
    if (!/^\d+$/.test(perRaw)) return res.status(400).json({ error: 'invalid_per' });
    const page = parseInt(pageRaw);
    const per = parseInt(perRaw);
    // BUG-A: no upper bound on per
    if (per < 1) return res.status(400).json({ error: 'invalid_per' });

    const u = currentUser(req);
    const all = u.role === 'admin' ? state.expenses : state.expenses.filter(e => e.userId === u.id);
    const sorted = [...all].sort((a, b) => a.id - b.id);
    const total = sorted.length;
    // BUG-C: no min 1
    const totalPages = Math.ceil(total / per);
    // BUG-B: 404 beyond last page
    if (total > 0 && page > totalPages) return res.status(404).json({ error: 'page_not_found' });
    const start = (page - 1) * per;
    const slice = sorted.slice(start, start + per).map(ser);

    const linkParts = [];
    linkParts.push(`</api/expenses?page=1&per=${per}>; rel="first"`);
    if (page > 1) linkParts.push(`</api/expenses?page=${page - 1}&per=${per}>; rel="prev"`);
    if (page < totalPages) linkParts.push(`</api/expenses?page=${page + 1}&per=${per}>; rel="next"`);
    linkParts.push(`</api/expenses?page=${Math.max(1, totalPages)}&per=${per}>; rel="last"`);
    res.setHeader('Link', linkParts.join(', '));
    res.json({ expenses: slice, page, per, total, totalPages });
  });
};
