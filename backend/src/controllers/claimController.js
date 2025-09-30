const Claim = require('../models/Claim');
const UserPolicy = require('../models/UserPolicy');

exports.submit = async (req, res) => {
  try {
    const { policyId, incidentDate, description, amount } = req.body;
    const up = await UserPolicy.findOne({ _id: policyId, userId: req.user._id });
    if (!up) return res.status(400).json({ error: 'Policy not owned by user' });
    const claim = await Claim.create({
      userId: req.user._id,
      userPolicyId: up._id,
      incidentDate,
      description,
      amountClaimed: amount
    });
    res.status(201).json(claim);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.list = async (req, res) => {
  if (req.user.role === 'admin' || req.user.role === 'agent') {
    const all = await Claim.find({}).populate('userId userPolicyId').lean();
    return res.json(all);
  }
  const mine = await Claim.find({ userId: req.user._id }).populate('userPolicyId').lean();
  res.json(mine);
};

exports.get = async (req, res) => {
  const c = await Claim.findById(req.params.id).populate('userId userPolicyId').lean();
  if (!c) return res.status(404).json({ error: 'Not found' });
  if (req.user.role === 'customer' && String(c.userId._id) !== String(req.user._id)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  res.json(c);
};

exports.updateStatus = async (req, res) => {
  const { status, notes } = req.body;
  const c = await Claim.findById(req.params.id);
  if (!c) return res.status(404).json({ error: 'Not found' });
  c.status = status;
  c.decisionNotes = notes;
  c.decidedByAgentId = req.user._id;
  await c.save();
  res.json(c);
};
