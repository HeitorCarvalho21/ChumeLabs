const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product_name: String,
  size: Number,
  quantity: Number,
  price: Number,
}, { _id: false });

const orderSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [orderItemSchema],
  total: { type: Number, required: true },
  payment_method: { type: String, required: true },
  status: { type: String, enum: ['confirmed', 'pending', 'delivered', 'cancelled'], default: 'confirmed' },
  distance_km: { type: Number, default: 0 },
}, { timestamps: true });

orderSchema.methods.toClientObject = function () {
  const obj = this.toObject();
  obj.id = obj._id.toString();
  obj.created_by_id = obj.user_id.toString();
  obj.created_date = obj.createdAt;
  return obj;
};

module.exports = mongoose.model('Order', orderSchema);
