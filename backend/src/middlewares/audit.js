const AuditLog = require('../models/AuditLog');

function audit(action) {
  return async (req, res, next) => {
    try {
      const details = {
        method: req.method,
        path: req.originalUrl,
        body: req.body
      };
      await AuditLog.create({
        action,
        actorId: req.user ? req.user._id : null,
        details,
        ip: req.ip
      });
    } catch (err) {
      // non-fatal
      console.warn('Audit error', err.message);
    }
    next();
  };
}

module.exports = audit;
