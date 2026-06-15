# Chume Labs 👟

Loja de tênis premium. Principais coisas utilizadas:  MongoDB + Express + JWT, e react pra estilização.

## Pré-requisitos

- Node.js
- MongoDB (local ou Atlas, no caso neste projeto é ATLAS)

## Setup rápido

```bash
chmod +x setup.sh && ./setup.sh
```

Ou manualmente:

### Backend

```bash
cd backend
cp .env.example .env   # edite o .env com suas configs
npm install
npm run dev            # roda em http://localhost:3001
```

### Frontend

```bash
npm install
npm run dev            # roda em http://localhost:5173
```

## Configuração do backend (.env)

| Variável | Descrição | Obrigatória |
|---|---|---|
| `MONGODB_URI` | URI do MongoDB | ✅ |
| `JWT_SECRET` | Chave secreta JWT | ✅ |
| `GOOGLE_CLIENT_ID` | Client ID do Google OAuth | Opcional |
| `GOOGLE_CLIENT_SECRET` | Client Secret do Google OAuth | Opcional |
| `EMAIL_USER` | Email para envio de OTP/reset | Opcional |
| `EMAIL_PASS` | Senha de app do email | Opcional |
| `ANTHROPIC_API_KEY` | Chave da API Anthropic (chat) | Opcional |

> Sem `EMAIL_USER`, os códigos OTP aparecem no console do backend em desenvolvimento.

## Configurar Google OAuth

1. Acesse [Google Cloud Console](https://console.cloud.google.com)
2. Crie um projeto → Credenciais → ID do cliente OAuth 2.0
3. Authorized redirect URIs: `http://localhost:3001/api/auth/google/callback`
4. Copie o Client ID e Client Secret para o `.env`

## Estrutura

```
ChumeLabs/
├── backend/
│   ├── models/          # Mongoose models (User, Product, CartItem, Order, Review, Collaborator)
│   ├── routes/          # Express routes (auth, entities, llm)
│   ├── middleware/       # JWT auth middleware
│   ├── config/          # Conexão MongoDB
│   └── server.js        # Entry point
├── src/
│   ├── api/
│   │   └── base44Client.js  # Renomeado, agora é o apiClient local
│   ├── lib/
│   │   └── AuthContext.jsx  # Auth com JWT
│   └── pages/           # Páginas (sem alteração no frontend)
└── setup.sh
```

## CEO / Roles

O email `Rodrigonamikaze12345@gmail.com` é automaticamente CEO.  
Outros usuários recebem roles via página `/collaborators`.
