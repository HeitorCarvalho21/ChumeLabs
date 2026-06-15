#!/bin/bash
# setup.sh — Configura e sobe o projeto ChumeLabs localmente

echo "🔧 Setup do ChumeLabs"
echo "========================"

# 1. Backend
echo ""
echo "📦 Instalando dependências do backend..."
cd backend
npm install

# Criar .env do backend se não existir
if [ ! -f .env ]; then
  echo ""
  echo "⚙️  Criando .env do backend a partir do .env.example..."
  cp .env.example .env
  echo "✅ .env criado! Edite backend/.env e configure:"
  echo "   - MONGODB_URI (padrão: mongodb://localhost:27017/chumelabs)"
  echo "   - JWT_SECRET (mude para uma chave segura)"
  echo "   - GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET (opcional, para login Google)"
  echo "   - EMAIL_USER / EMAIL_PASS (opcional, para envio de emails)"
fi

cd ..

# 2. Frontend
echo ""
echo "📦 Instalando dependências do frontend..."
npm install

echo ""
echo "✅ Setup concluído!"
echo ""
echo "Para rodar o projeto:"
echo "  Terminal 1 (backend):  cd backend && npm run dev"
echo "  Terminal 2 (frontend): npm run dev"
echo ""
echo "Acesse: http://localhost:5173"
echo "API:    http://localhost:3001"
