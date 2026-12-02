// F03 BUGGY:
//  BUG-A: key length check missing — strings over 200 chars accepted
//  BUG-B: key stored GLOBALLY (not per user) — one user's key replays another's expense
module.exports = function apply(srv) {
  const { app, state, hooks, helpers: { currentUser, ser } } = srv;

  state.idempotency = new Map();

  function validKey(k) {
    if (typeof k !== 'string') return false;
    if (k.length < 1) return false;
    // BUG-A: missing upper length bound
    return /^[\x20-\x7e]+$/.test(k);
  }

  hooks.beforeExpenseCreate.push((req, res, next) => {
    const key = req.headers['idempotency-key'];
    if (key === undefined) return next();
    if (!validKey(key)) return res.status(400).json({ error: 'invalid_idempotency_key' });
    const u = currentUser(req);
    if (!u) return next();
    // BUG-B: no userId in slot key — globally shared
    const slot = `::${key}`;
    if (state.idempotency.has(slot)) {
      return res.status(200).json(state.idempotency.get(slot));
    }
    req.__idempSlot = slot;
    next();
  });

  hooks.afterExpenseCreate.push((e, req) => {
    if (req.__idempSlot) state.idempotency.set(req.__idempSlot, ser(e));
  });
};
