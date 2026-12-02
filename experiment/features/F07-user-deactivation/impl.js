// F07 BUGGY:
//  BUG-A: cannot_delete_self check missing — admin can delete self
//  BUG-B: existing sessions NOT invalidated — deactivated user's session still works
//  BUG-C: GET /api/users returns 200 for employees too (no requireAdmin)
module.exports = function apply(srv) {
  const { app, state, hooks, helpers: { requireAuth, requireAdmin, currentUser } } = srv;

  // BUG-B: no session-level check for deactivated accounts

  hooks.beforeLogin.push((req, res, next, user, short) => {
    if (user.active === false) {
      res.status(401).json({ error: 'account_disabled' });
      return short();
    }
    next();
  });

  // BUG-C: only requireAuth, no requireAdmin
  app.get('/api/users', requireAuth, (req, res) => {
    res.json({ users: state.users.map(u => ({ id: u.id, email: u.email, role: u.role, active: u.active !== false })) });
  });

  app.delete('/api/users/:id', requireAuth, requireAdmin, (req, res) => {
    const id = parseInt(req.params.id);
    const u = state.users.find(x => x.id === id);
    if (!u) return res.status(404).json({ error: 'not_found' });
    // BUG-A: self-delete check removed
    u.active = false;
    res.json({ id: u.id, active: false });
  });

  app.post('/api/users/:id/reactivate', requireAuth, requireAdmin, (req, res) => {
    const id = parseInt(req.params.id);
    const u = state.users.find(x => x.id === id);
    if (!u) return res.status(404).json({ error: 'not_found' });
    u.active = true;
    res.json({ id: u.id, active: true });
  });
};
