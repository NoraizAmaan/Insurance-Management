const User = require('../models/User');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret_dev_key_change_this';
const JWT_EXPIRES = process.env.JWT_EXPIRES_IN || '8h';

exports.register = async (req, res) => {
  const { name, email, password, role } = req.body;
  try {
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ error: 'Email already in use' });
    const user = await User.createWithPassword({ name, email, password, role });
    const u = user.toObject();
    delete u.passwordHash;
    res.status(201).json({ message: 'registered', user: u });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });
    const ok = await user.comparePassword(password);
    if (!ok) return res.status(400).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
    const u = user.toObject(); delete u.passwordHash;
    res.json({ token, user: u });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
