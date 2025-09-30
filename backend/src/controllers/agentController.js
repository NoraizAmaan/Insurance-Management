const User = require('../models/User');
const UserPolicy = require('../models/UserPolicy');
const Claim = require('../models/Claim');

exports.list = async (req, res) => {
  const agents = await User.find({ role: 'agent' }).select('-passwordHash').lean();
  res.json(agents);
};

exports.create = async (req, res) => {
  const { name, email, password } = req.body;
  const exists = await User.findOne({ email });
  if (exists) return res.status(400).json({ error: 'Email exists' });
  const u = await User.createWithPassword({ name, email, password, role: 'agent' });
  const obj = u.toObject(); delete obj.passwordHash;
  res.status(201).json(obj);
};

exports.assign = async (req, res) => {
  const id = req.params.id;
  const { type, targetId } = req.body; // type: 'policy' or 'claim', targetId: userPolicyId or claimId
  if (type === 'policy') {
    const up = await UserPolicy.findById(targetId);
    if (!up) return res.status(404).json({ error: 'UserPolicy not found' });
    up.assignedAgentId = id;
    await up.save();
    return res.json(up);
  } else if (type === 'claim') {
    const c = await Claim.findById(targetId);
    if (!c) return res.status(404).json({ error: 'Claim not found' });
    c.decidedByAgentId = id;
    await c.save();
    return res.json(c);
  }
  res.status(400).json({ error: 'Invalid type' });
};
