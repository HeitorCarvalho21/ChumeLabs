const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  product_id: { type: String, required: true },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  user_name: { type: String, default: '' },
  user_avatar: { type: String, default: '' },
  user_role_tag: { type: String, default: null },
  user_role_color: { type: String, default: null },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
}, { timestamps: true });

reviewSchema.methods.toClientObject = function () {
  const obj = this.toObject();
  obj.id = obj._id.toString();
  obj.created_by_id = obj.user_id.toString();
  return obj;
};

module.exports = mongoose.model('Review', reviewSchema);
