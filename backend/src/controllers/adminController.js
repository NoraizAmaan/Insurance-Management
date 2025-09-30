const AuditLog = require('../models/AuditLog');
const User = require('../models/User');
const UserPolicy = require('../models/UserPolicy');
const Claim = require('../models/Claim');
const Payment = require('../models/Payment');

exports.audit = async (req, res) => {
  const limit = parseInt(req.query.limit || '50', 10);
  const logs = await AuditLog.find({}).sort({ timestamp: -1 }).limit(limit).lean();
  res.json(logs);
};

exports.summary = async (req, res) => {
  const users = await User.countDocuments();
  const policiesSold = await UserPolicy.countDocuments();
  const claimsPending = await Claim.countDocuments({ status: 'PENDING' });
  const totalPaymentsAgg = await Payment.aggregate([{ $group: { _id: null, sum: { $sum: '$amount' } } }]);
  const totalPayments = totalPaymentsAgg[0] ? totalPaymentsAgg[0].sum : 0;
  res.json({ users, policiesSold, claimsPending, totalPayments });
};
