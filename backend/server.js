require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const passport = require('passport');
const connectDB = require('./config/db');

const app = express();

// Conectar ao banco
connectDB();

// Middlewares
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());

// Arquivos estáticos (uploads)
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// Rotas
app.use('/api/auth', require('./routes/auth'));
app.use('/api/entities', require('./routes/entities'));
app.use('/api/llm', require('./routes/llm'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'Chume Labs API rodando!' }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});
