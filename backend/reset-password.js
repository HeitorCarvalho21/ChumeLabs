require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const hash = await bcrypt.hash('123456', 10);
  await mongoose.connection.collection('users').updateOne(
    { email: 'rodrigonamikaze12345@gmail.com' },
    { $set: { password: hash, is_verified: true } }
  );
  console.log('✅ Senha resetada para: 123456');
  process.exit();
}).catch(e => { console.log('ERRO:', e.message); process.exit(); });