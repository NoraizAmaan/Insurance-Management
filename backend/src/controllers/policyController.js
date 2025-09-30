const PolicyProduct = require('../models/PolicyProduct');
const UserPolicy = require('../models/UserPolicy');
const Payment = require('../models/Payment');

exports.list = async (req, res) => {
  const items = await PolicyProduct.find({}).lean();
  res.json(items);
};

exports.get = async (req, res) => {
  const item = await PolicyProduct.findById(req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
};

exports.create = async (req, res) => {
  try {
    const payload = req.body;
    const p = await PolicyProduct.create(payload);
    res.status(201).json(p);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const p = await PolicyProduct.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!p) return res.status(404).json({ error: 'Not found' });
    res.json(p);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const p = await PolicyProduct.findByIdAndDelete(req.params.id);
    if (!p) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.purchase = async (req, res) => {
  try {
    console.log('Policy purchase request:', {
      productId: req.params.id,
      userId: req.user._id,
      body: req.body
    });

    const productId = req.params.id;
    const { startDate, termMonths, nominee } = req.body;
    const product = await PolicyProduct.findById(productId);
    if (!product) {
      console.log('Product not found:', productId);
      return res.status(404).json({ error: 'Product not found' });
    }
    
    const start = startDate ? new Date(startDate) : new Date();
    const months = termMonths || product.termMonths || 12;
    const end = new Date(start); 
    end.setMonth(end.getMonth() + months);
    
    console.log('Creating user policy with data:', {
      userId: req.user._id,
      policyProductId: product._id,
      startDate: start,
      endDate: end,
      premiumPaid: product.premium * (months / 12),
      nominee
    });

    // Create the user policy
    const userPolicy = await UserPolicy.create({
      userId: req.user._id,
      policyProductId: product._id,
      startDate: start,
      endDate: end,
      premiumPaid: product.premium * (months / 12),
      nominee
    });

    console.log('User policy created:', userPolicy._id);

    // Automatically record the first premium payment
    const firstPremium = product.premium * (months / 12);
    const payment = await Payment.create({
      userId: req.user._id,
      userPolicyId: userPolicy._id,
      amount: firstPremium,
      method: 'CARD',
      reference: 'POLICY_PURCHASE_' + userPolicy._id.toString().slice(-6).toUpperCase()
    });

    console.log('Payment recorded:', payment._id);
    console.log('Policy purchase successful');

    res.status(201).json(userPolicy);
  } catch (err) {
    console.error('Policy purchase error:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.myPolicies = async (req, res) => {
  const list = await UserPolicy.find({ userId: req.user._id }).populate('policyProductId').lean();
  res.json(list);
};

exports.cancelPolicy = async (req, res) => {
  const id = req.params.id;
  const up = await UserPolicy.findById(id);
  if (!up) return res.status(404).json({ error: 'Not found' });
  if (String(up.userId) !== String(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not allowed' });
  }
  up.status = 'CANCELLED';
  await up.save();
  res.json({ message: 'cancelled', policy: up });
};
