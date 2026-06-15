const mongoose = require('mongoose');

const collaboratorSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  email: { type: String, required: true },
  tag: { type: String, enum: ['dev', 'ecommerce'], required: true },
  added_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

collaboratorSchema.methods.toClientObject = function () {
  const obj = this.toObject();
  obj.id = obj._id.toString();
  return obj;
};

module.exports = mongoose.model('Collaborator', collaboratorSchema);
