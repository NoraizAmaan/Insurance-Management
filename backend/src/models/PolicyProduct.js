const mongoose = require('mongoose');

const policySchema = new mongoose.Schema({
  code: String,
  title: String,
  description: String,
  premium: Number,
  termMonths: Number,
  minSumInsured: Number
}, 
{ timestamps: true }
);

module.exports = mongoose.model('PolicyProduct', policySchema);
