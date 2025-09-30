const Payment = require('../models/Payment');
const UserPolicy = require('../models/UserPolicy');

exports.record = async (req, res) => {
  try {
    const { policyId, amount, method, reference } = req.body;
    const up = policyId ? await UserPolicy.findOne({ _id: policyId, userId: req.user._id }) : null;
    if (policyId && !up) return res.status(400).json({ error: 'Policy not found for user' });
    const p = await Payment.create({
      userId: req.user._id,
      userPolicyId: up ? up._id : null,
      amount, method: method || 'SIMULATED', reference
    });
    res.status(201).json(p);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.forUser = async (req, res) => {
  const list = await Payment.find({ userId: req.user._id })
    .populate('userPolicyId', 'policyProductId startDate endDate')
    .populate('userPolicyId.policyProductId', 'title code')
    .lean();
  res.json(list);
};
