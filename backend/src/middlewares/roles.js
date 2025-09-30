function requireRole(...allowed) {
  return function (req, res, next) {
    const role = req.user && req.user.role;
    if (!role || !allowed.includes(role)) {
      return res.status(403).json({ error: 'Forbidden: insufficient role' });
    }
    next();
  };
}

module.exports = { requireRole };
