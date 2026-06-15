// ============================================================
// apiClient.js — substitui o base44Client
// Todas as chamadas vão para o backend Express local
// ============================================================

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const getToken = () => localStorage.getItem('chume_token');
const setToken = (t) => { if (t) localStorage.setItem('chume_token', t); };
const removeToken = () => localStorage.removeItem('chume_token');

async function request(method, path, data = null, isFormData = false) {
  const headers = {};
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!isFormData) headers['Content-Type'] = 'application/json';

  const options = { method, headers };
  if (data) options.body = isFormData ? data : JSON.stringify(data);

  const res = await fetch(`${API_URL}${path}`, options);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    const error = new Error(err.message || 'Erro na requisição');
    error.status = res.status;
    throw error;
  }
  return res.json();
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

const auth = {
  async register({ email, password }) {
    return request('POST', '/api/auth/register', { email, password });
  },
  async verifyOtp({ email, otpCode }) {
    const data = await request('POST', '/api/auth/verify-otp', { email, otpCode });
    if (data.access_token) setToken(data.access_token);
    return data;
  },
  async resendOtp(email) {
    return request('POST', '/api/auth/resend-otp', { email });
  },
  async loginViaEmailPassword(email, password) {
    const data = await request('POST', '/api/auth/login', { email, password });
    if (data.access_token) setToken(data.access_token);
    return data;
  },
  async me() {
    return request('GET', '/api/auth/me');
  },
  async updateMe(profileData) {
    return request('PATCH', '/api/auth/me', profileData);
  },
  async resetPasswordRequest(email) {
    return request('POST', '/api/auth/reset-password-request', { email });
  },
  async resetPassword({ resetToken, newPassword }) {
    return request('POST', '/api/auth/reset-password', { resetToken, newPassword });
  },
  setToken,
  logout(redirectUrl) {
    removeToken();
    window.location.href = redirectUrl || '/login';
  },
  redirectToLogin(returnUrl) {
    window.location.href = `/login${returnUrl ? `?from=${encodeURIComponent(returnUrl)}` : ''}`;
  },
  loginWithProvider(provider, redirectTo) {
    if (provider === 'google') {
      window.location.href = `${API_URL}/api/auth/google`;
    }
  },
};

// ─── Entidade genérica ────────────────────────────────────────────────────────

function makeEntity(name) {
  return {
    async list() {
      return request('GET', `/api/entities/${name}`);
    },
    async filter(params) {
      const qs = params ? '?' + new URLSearchParams(params).toString() : '';
      return request('GET', `/api/entities/${name}${qs}`);
    },
    async get(id) {
      return request('GET', `/api/entities/${name}/${id}`);
    },
    async create(data) {
      return request('POST', `/api/entities/${name}`, data);
    },
    async update(id, data) {
      return request('PATCH', `/api/entities/${name}/${id}`, data);
    },
    async delete(id) {
      return request('DELETE', `/api/entities/${name}/${id}`);
    },
  };
}

// ─── Integrations (substituições) ─────────────────────────────────────────────

const integrations = {
  Core: {
    async UploadFile({ file }) {
      const formData = new FormData();
      formData.append('file', file);
      const data = await request('POST', '/api/entities/upload', formData, true);
      return data; // { file_url }
    },
    async InvokeLLM({ prompt }) {
      // Chama a Anthropic API pelo backend para não expor chave no frontend
      // Por enquanto retorna resposta genérica — configure ANTHROPIC_API_KEY no backend para ativar
      try {
        return await request('POST', '/api/llm/invoke', { prompt });
      } catch {
        return 'Olá! No momento estou em manutenção. Por favor, entre em contato pelo WhatsApp: +55 15 99703-2063';
      }
    },
  },
};

// ─── Exportação principal (compatível com o uso anterior) ─────────────────────

export const base44 = {
  auth,
  entities: {
    Product: makeEntity('Product'),
    CartItem: makeEntity('CartItem'),
    Order: makeEntity('Order'),
    Review: makeEntity('Review'),
    Collaborator: makeEntity('Collaborator'),
    User: makeEntity('User'),
  },
  integrations,
};
