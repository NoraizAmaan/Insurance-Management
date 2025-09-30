const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret_dev_key_change_this';
const JWT_EXPIRES = process.env.JWT_EXPIRES_IN || '8h';

exports.sign = (payload) => jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES });
exports.verify = (token) => jwt.verify(token, JWT_SECRET);
