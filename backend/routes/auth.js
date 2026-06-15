const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');
const { auth } = require('../middleware/auth');

// ─── Helpers ─────────────────────────────────────────────────────────────────

const generateToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '30d' });

const generateOtp = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

const sendEmail = async ({ to, subject, html }) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    // Sem config de email: só loga no console (útil para desenvolvimento)
    console.log(`📧 [DEV EMAIL] Para: ${to} | Assunto: ${subject}`);
    console.log(html.replace(/<[^>]+>/g, ''));
    return;
  }
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
  await transporter.sendMail({ from: process.env.EMAIL_USER, to, subject, html });
};

// ─── Google OAuth ─────────────────────────────────────────────────────────────

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID || 'not_configured',
  clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'not_configured',
  callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3001/api/auth/google/callback',
}, async (accessToken, refreshToken, profile, done) => {
  try {
    let user = await User.findOne({ google_id: profile.id });
    if (!user) {
      user = await User.findOne({ email: profile.emails[0].value });
      if (user) {
        user.google_id = profile.id;
        if (!user.avatar_url && profile.photos?.[0]?.value) {
          user.avatar_url = profile.photos[0].value;
        }
        await user.save();
      } else {
        user = await User.create({
          google_id: profile.id,
          email: profile.emails[0].value,
          full_name: profile.displayName,
          display_name: profile.displayName,
          avatar_url: profile.photos?.[0]?.value || '',
          is_verified: true,
        });
      }
    }
    return done(null, user);
  } catch (err) {
    return done(err, null);
  }
}));

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

// ─── Rotas ───────────────────────────────────────────────────────────────────

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email e senha são obrigatórios' });

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email já cadastrado' });

    const otp = generateOtp();
    const user = await User.create({
      email,
      password,
      otp_code: otp,
      otp_expires: new Date(Date.now() + 15 * 60 * 1000), // 15 min
    });

    await sendEmail({
      to: email,
      subject: 'Chume Labs — Verifique seu email',
      html: `<p>Seu código de verificação é: <strong>${otp}</strong></p><p>Válido por 15 minutos.</p>`,
    });

    res.json({ message: 'Código enviado para o email', email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erro ao registrar' });
  }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otpCode } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'Usuário não encontrado' });

    if (user.otp_code !== otpCode || !user.otp_expires || user.otp_expires < new Date()) {
      return res.status(400).json({ message: 'Código inválido ou expirado' });
    }

    user.is_verified = true;
    user.otp_code = null;
    user.otp_expires = null;
    await user.save();

    const token = generateToken(user._id);
    res.json({ access_token: token, user: user.toSafeObject() });
  } catch (err) {
    res.status(500).json({ message: 'Erro ao verificar código' });
  }
});

// POST /api/auth/resend-otp
router.post('/resend-otp', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'Usuário não encontrado' });

    const otp = generateOtp();
    user.otp_code = otp;
    user.otp_expires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    await sendEmail({
      to: email,
      subject: 'Chume Labs — Novo código de verificação',
      html: `<p>Seu novo código: <strong>${otp}</strong></p>`,
    });

    res.json({ message: 'Código reenviado' });
  } catch (err) {
    res.status(500).json({ message: 'Erro ao reenviar código' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !user.password) return res.status(401).json({ message: 'Email ou senha inválidos' });
    if (!user.is_verified) return res.status(403).json({ message: 'Email não verificado. Verifique seu email antes de entrar.' });

    const valid = await user.comparePassword(password);
    if (!valid) return res.status(401).json({ message: 'Email ou senha inválidos' });

    const token = generateToken(user._id);
    res.json({ access_token: token, user: user.toSafeObject() });
  } catch (err) {
    res.status(500).json({ message: 'Erro ao fazer login' });
  }
});

// GET /api/auth/me
router.get('/me', auth, async (req, res) => {
  res.json(req.user.toSafeObject());
});

// PATCH /api/auth/me
router.patch('/me', auth, async (req, res) => {
  try {
    const allowed = ['display_name', 'avatar_url', 'street', 'number', 'complement', 'neighborhood', 'city', 'state', 'zip'];
    for (const key of allowed) {
      if (req.body[key] !== undefined) req.user[key] = req.body[key];
    }
    await req.user.save();
    res.json(req.user.toSafeObject());
  } catch (err) {
    res.status(500).json({ message: 'Erro ao atualizar perfil' });
  }
});

// POST /api/auth/reset-password-request
router.post('/reset-password-request', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    // Sempre retorna 200 (segurança)
    if (!user) return res.json({ message: 'Se o email existir, você receberá o link.' });

    const token = crypto.randomBytes(32).toString('hex');
    user.reset_token = token;
    user.reset_token_expires = new Date(Date.now() + 60 * 60 * 1000); // 1h
    await user.save();

    const link = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
    await sendEmail({
      to: email,
      subject: 'Chume Labs — Redefinição de senha',
      html: `<p>Clique no link para redefinir sua senha:</p><a href="${link}">${link}</a><p>Válido por 1 hora.</p>`,
    });

    res.json({ message: 'Se o email existir, você receberá o link.' });
  } catch (err) {
    res.status(500).json({ message: 'Erro ao processar solicitação' });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { resetToken, newPassword } = req.body;
    const user = await User.findOne({ reset_token: resetToken, reset_token_expires: { $gt: new Date() } });
    if (!user) return res.status(400).json({ message: 'Token inválido ou expirado' });

    user.password = newPassword;
    user.reset_token = null;
    user.reset_token_expires = null;
    await user.save();
    res.json({ message: 'Senha redefinida com sucesso' });
  } catch (err) {
    res.status(500).json({ message: 'Erro ao redefinir senha' });
  }
});

// GET /api/auth/google
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));

// GET /api/auth/google/callback
router.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?error=google` }),
  (req, res) => {
    const token = generateToken(req.user._id);
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/?access_token=${token}`);
  }
);

module.exports = router;
