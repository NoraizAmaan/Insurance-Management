const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  email: { 
    type: String, 
    required: true, 
    unique: true 
  },
  passwordHash: { 
    type: String, 
    required: true 
  },
  role: { 
    type: String, 
    enum: ['customer','agent','admin'], 
    default: 'customer' 
  }
}, 
{ timestamps: true }
);

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

userSchema.statics.createWithPassword = async function (userObj) {
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(userObj.password, salt);
  const u = new this({
    name: userObj.name,
    email: userObj.email,
    passwordHash: hash,
    role: userObj.role || 'customer'
  });
  return u.save();
};

module.exports = mongoose.model('User', userSchema);
