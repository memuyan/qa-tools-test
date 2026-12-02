// F06 BUGGY:
//  BUG-A: session NOT destroyed after password change (stays logged in — fine for UX, bad for security spec)
//  BUG-B: password_unchanged check missing — accepts same password as new
//  BUG-C: weak_password uses < 6 instead of < 8
const bcrypt = require('bcryptjs');
module.exports = function apply(srv) {
  const { app, state, helpers: { requireAuth, currentUser } } = srv;

  app.post('/api/password-change', requireAuth, async (req, res) => {
    const { currentPassword, newPassword } = req.body || {};
    const u = currentUser(req);
    if (!currentPassword || !(await bcrypt.compare(currentPassword, u.passHash))) {
      return res.status(401).json({ error: 'wrong_password' });
    }
    // BUG-C: uses 6 instead of 8
    if (typeof newPassword !== 'string' || newPassword.length < 6) {
      return res.status(400).json({ error: 'weak_password' });
    }
    // BUG-B: no password_unchanged check
    u.passHash = await bcrypt.hash(newPassword, 8);
    // BUG-A: don't destroy session
    res.status(200).json({ ok: true });
  });
};
