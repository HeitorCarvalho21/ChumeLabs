const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  product_id: { type: String, required: true },
  product_name: { type: String, required: true },
  product_image: { type: String, default: '' },
  price: { type: Number, required: true },
  size: { type: Number, required: true },
  quantity: { type: Number, default: 1 },
}, { timestamps: true });

cartItemSchema.methods.toClientObject = function () {
  const obj = this.toObject();
  obj.id = obj._id.toString();
  obj.created_by_id = obj.user_id.toString();
  return obj;
};

module.exports = mongoose.model('CartItem', cartItemSchema);
