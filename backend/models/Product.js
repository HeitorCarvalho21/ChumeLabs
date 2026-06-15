const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  brand: { type: String, required: true },
  category: { type: String, enum: ['esportivos', 'estilosos'], required: true },
  price: { type: Number, required: true },
  discount_percent: { type: Number, default: 0 },
  description: { type: String, default: '' },
  fit_score: { type: String, enum: ['true_to_size', 'runs_small', 'runs_large', ''], default: '' },
  featured: { type: Boolean, default: false },
  image_url: { type: String, default: '' },
  gallery: [{ type: String }],
  sizes: [{ type: Number }],
  stock_by_size: { type: Map, of: Number, default: {} },
  rating: { type: Number, default: 5 },
  review_count: { type: Number, default: 0 },
  tags: [{ type: String }],
  created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

productSchema.methods.toClientObject = function () {
  const obj = this.toObject();
  obj.id = obj._id.toString();
  // Converter Map para objeto simples
  if (obj.stock_by_size instanceof Map) {
    const plain = {};
    obj.stock_by_size.forEach((v, k) => { plain[k] = v; });
    obj.stock_by_size = plain;
  }
  return obj;
};

module.exports = mongoose.model('Product', productSchema);
