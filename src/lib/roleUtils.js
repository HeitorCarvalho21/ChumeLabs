// Role utilities for Chume Labs
export const CEO_EMAIL = 'Rodrigonamikaze12345@gmail.com';

export function getUserAppRole(user) {
  if (!user) return 'user';
  if (user.email?.toLowerCase() === CEO_EMAIL.toLowerCase()) return 'ceo';
  return user.app_role || 'user';
}

export function canAddProduct(user) {
  const role = getUserAppRole(user);
  return role === 'ceo' || role === 'dev' || role === 'ecommerce';
}

export function canDeleteAnyReview(user) {
  const role = getUserAppRole(user);
  return role === 'ceo' || role === 'dev';
}

export function canDeleteProduct(user) {
  const role = getUserAppRole(user);
  return role === 'ceo' || role === 'dev';
}

export function canEditProduct(user, product) {
  const role = getUserAppRole(user);
  if (role === 'ceo' || role === 'dev') return true;
  if (role === 'ecommerce') {
    return product?.created_by === user?.id || product?.created_by_id === user?.id;
  }
  return false;
}

export function canViewAllOrders(user) {
  const role = getUserAppRole(user);
  return role === 'dev';
}

export function getRoleTag(user) {
  const role = getUserAppRole(user);
  const tags = {
    ceo: { label: 'CEO', color: 'bg-amber-500 text-white' },
    dev: { label: 'Dev', color: 'bg-blue-600 text-white' },
    ecommerce: { label: 'E-commerce', color: 'bg-purple-600 text-white' },
    user: null,
  };
  return tags[role] || null;
}