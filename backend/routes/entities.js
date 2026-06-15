const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { auth, optionalAuth } = require('../middleware/auth');
const Product = require('../models/Product');
const CartItem = require('../models/CartItem');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Collaborator = require('../models/Collaborator');
const User = require('../models/User');

// ─── Upload de arquivos ───────────────────────────────────────────────────────

const uploadDir = path.join(__dirname, '../../public/uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

router.post('/upload', auth, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Nenhum arquivo enviado' });
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  res.json({ file_url: `${baseUrl}/uploads/${req.file.filename}` });
});

// ─── Products ─────────────────────────────────────────────────────────────────

// GET /api/entities/Product  (list ou filter)
router.get('/Product', optionalAuth, async (req, res) => {
  try {
    const filter = {};
    if (req.query.id) filter._id = req.query.id;
    if (req.query.category) filter.category = req.query.category;
    if (req.query.brand) filter.brand = req.query.brand;
    if (req.query.featured) filter.featured = req.query.featured === 'true';
    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json(products.map(p => p.toClientObject()));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/entities/Product/:id
router.get('/Product/:id', optionalAuth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Produto não encontrado' });
    res.json(product.toClientObject());
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/entities/Product
router.post('/Product', auth, async (req, res) => {
  try {
    const product = await Product.create({ ...req.body, created_by: req.user._id });
    res.status(201).json(product.toClientObject());
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PATCH /api/entities/Product/:id
router.patch('/Product/:id', auth, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) return res.status(404).json({ message: 'Produto não encontrado' });
    res.json(product.toClientObject());
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/entities/Product/:id
router.delete('/Product/:id', auth, async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Produto removido' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── CartItem ─────────────────────────────────────────────────────────────────

// GET /api/entities/CartItem  (do usuário atual)
router.get('/CartItem', auth, async (req, res) => {
  try {
    const items = await CartItem.find({ user_id: req.user._id });
    res.json(items.map(i => i.toClientObject()));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/entities/CartItem
router.post('/CartItem', auth, async (req, res) => {
  try {
    const item = await CartItem.create({ ...req.body, user_id: req.user._id });
    res.status(201).json(item.toClientObject());
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PATCH /api/entities/CartItem/:id
router.patch('/CartItem/:id', auth, async (req, res) => {
  try {
    const item = await CartItem.findOneAndUpdate(
      { _id: req.params.id, user_id: req.user._id },
      req.body,
      { new: true }
    );
    if (!item) return res.status(404).json({ message: 'Item não encontrado' });
    res.json(item.toClientObject());
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/entities/CartItem/:id
router.delete('/CartItem/:id', auth, async (req, res) => {
  try {
    await CartItem.findOneAndDelete({ _id: req.params.id, user_id: req.user._id });
    res.json({ message: 'Item removido' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Order ────────────────────────────────────────────────────────────────────

// GET /api/entities/Order
router.get('/Order', auth, async (req, res) => {
  try {
    // Filtro: se vier created_by_id na query usa ele, senão usa o user autenticado
    const userId = req.query.created_by_id || req.user._id;
    const orders = await Order.find({ user_id: userId }).sort({ createdAt: -1 });
    res.json(orders.map(o => o.toClientObject()));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/entities/Order
router.post('/Order', auth, async (req, res) => {
  try {
    const order = await Order.create({ ...req.body, user_id: req.user._id });
    res.status(201).json(order.toClientObject());
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PATCH /api/entities/Order/:id
router.patch('/Order/:id', auth, async (req, res) => {
  try {
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, user_id: req.user._id },
      req.body,
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Pedido não encontrado' });
    res.json(order.toClientObject());
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ─── Review ───────────────────────────────────────────────────────────────────

// GET /api/entities/Review?product_id=xxx
router.get('/Review', optionalAuth, async (req, res) => {
  try {
    const filter = {};
    if (req.query.product_id) filter.product_id = req.query.product_id;
    const reviews = await Review.find(filter).sort({ createdAt: -1 });
    res.json(reviews.map(r => r.toClientObject()));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/entities/Review
router.post('/Review', auth, async (req, res) => {
  try {
    const review = await Review.create({ ...req.body, user_id: req.user._id });
    res.status(201).json(review.toClientObject());
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PATCH /api/entities/Review/:id
router.patch('/Review/:id', auth, async (req, res) => {
  try {
    const review = await Review.findOneAndUpdate(
      { _id: req.params.id, user_id: req.user._id },
      req.body,
      { new: true }
    );
    if (!review) return res.status(404).json({ message: 'Avaliação não encontrada' });
    res.json(review.toClientObject());
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/entities/Review/:id
router.delete('/Review/:id', auth, async (req, res) => {
  try {
    await Review.findOneAndDelete({ _id: req.params.id });
    res.json({ message: 'Avaliação removida' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Collaborator ─────────────────────────────────────────────────────────────

// GET /api/entities/Collaborator
router.get('/Collaborator', auth, async (req, res) => {
  try {
    const collaborators = await Collaborator.find({});
    res.json(collaborators.map(c => c.toClientObject()));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/entities/Collaborator
router.post('/Collaborator', auth, async (req, res) => {
  try {
    const collab = await Collaborator.create({ ...req.body, added_by: req.user._id });
    res.status(201).json(collab.toClientObject());
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/entities/Collaborator/:id
router.delete('/Collaborator/:id', auth, async (req, res) => {
  try {
    await Collaborator.findByIdAndDelete(req.params.id);
    res.json({ message: 'Colaborador removido' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── User (busca por email para Collaborators) ────────────────────────────────

// GET /api/entities/User?email=xxx
router.get('/User', auth, async (req, res) => {
  try {
    const filter = {};
    if (req.query.email) filter.email = req.query.email.toLowerCase();
    const users = await User.find(filter).limit(10);
    res.json(users.map(u => u.toSafeObject()));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/entities/User/:id  (atualiza app_role)
router.patch('/User/:id', auth, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!user) return res.status(404).json({ message: 'Usuário não encontrado' });
    res.json(user.toSafeObject());
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
