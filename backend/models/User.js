const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String }, // null para usuários Google
  full_name: { type: String, default: '' },
  display_name: { type: String, default: '' },
  avatar_url: { type: String, default: '' },
  google_id: { type: String, default: null },
  app_role: { type: String, enum: ['user', 'ceo', 'dev', 'ecommerce'], default: 'user' },
  is_verified: { type: Boolean, default: false },
  otp_code: { type: String, default: null },
  otp_expires: { type: Date, default: null },
  reset_token: { type: String, default: null },
  reset_token_expires: { type: Date, default: null },
  // Endereço
  street: { type: String, default: '' },
  number: { type: String, default: '' },
  complement: { type: String, default: '' },
  neighborhood: { type: String, default: '' },
  city: { type: String, default: '' },
  state: { type: String, default: '' },
  zip: { type: String, default: '' },
}, { timestamps: true });

// Hash da senha antes de salvar
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// Não retornar campos sensíveis
userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.otp_code;
  delete obj.otp_expires;
  delete obj.reset_token;
  delete obj.reset_token_expires;
  obj.id = obj._id.toString();
  return obj;
};

module.exports = mongoose.model('User', userSchema);
