const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  userPolicyId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'UserPolicy' 
  },
  amount: Number,

  method: { 
    type: String, 
    enum: ['CARD','NETBANKING','OFFLINE','SIMULATED'], 
    default: 'SIMULATED' 
  },
  reference: String
}, 
{ timestamps: true }
);

module.exports = mongoose.model('Payment', paymentSchema);
