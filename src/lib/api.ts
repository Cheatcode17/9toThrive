const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

function buildQuery(params = {}) {
  const parts = [];
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '') return;
    if (Array.isArray(v)) {
      v.forEach((item) => parts.push(`${encodeURIComponent(k)}[]=${encodeURIComponent(String(item))}`));
    } else {
      parts.push(`${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
    }
  });
  return parts.join('&');
}

export async function fetchProducts(params = {}) {
  const q = buildQuery(params);
  const url = `${API_BASE}/api/products${q ? `?${q}` : ''}`;
  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text().catch(() => null);
    const err = text || res.statusText || 'Failed to fetch products';
    throw new Error(err);
  }
  return res.json();
}

export async function fetchProduct(id) {
  const res = await fetch(`${API_BASE}/api/products/${id}`);
  if (!res.ok) {
    const text = await res.text().catch(() => null);
    throw new Error(text || 'Failed to fetch product');
  }
  return res.json();
}
// Reviews
export async function fetchProductReviews(productId, page = 1, limit = 10) {
  const q = buildQuery({ page, limit });
  const url = `${API_BASE}/api/products/${productId}/reviews${q ? `?${q}` : ''}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch reviews');
  return res.json();
}

export async function submitProductReview(productId, rating, text, author = '', token = '') {
  const res = await fetch(`${API_BASE}/api/products/${productId}/reviews`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify({ rating, text, author }),
  });
  if (!res.ok) {
    const err = await res.text().catch(() => 'Failed to submit review');
    throw new Error(err);
  }
  return res.json();
}

// Wishlist
export async function fetchWishlist(token) {
  const res = await fetch(`${API_BASE}/api/wishlist/items`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to fetch wishlist');
  return res.json();
}

export async function addToWishlist(productId, token) {
  const res = await fetch(`${API_BASE}/api/wishlist/add/${productId}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to add to wishlist');
  return res.json();
}

export async function removeFromWishlist(productId, token) {
  const res = await fetch(`${API_BASE}/api/wishlist/remove/${productId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to remove from wishlist');
  return res.json();
}

// Users / Profile
export async function fetchUserProfile(token) {
  const res = await fetch(`${API_BASE}/api/users/profile`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to fetch profile');
  return res.json();
}

export async function fetchUserOrders(token, page = 1, limit = 10) {
  const q = buildQuery({ page, limit });
  const url = `${API_BASE}/api/users/profile/orders${q ? `?${q}` : ''}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to fetch orders');
  return res.json();
}

// Payments
export async function createCheckoutSession(items, orderId = '', token) {
  const res = await fetch(`${API_BASE}/api/payments/checkout-session`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ items, orderId }),
  });
  if (!res.ok) {
    const err = await res.text().catch(() => 'Failed to create checkout session');
    throw new Error(err);
  }
  return res.json();
}

// PayPal
// PayPal integration removed. Use `createCheckoutSession` (Paystack/offline)
// or implement a different provider if needed.

export async function fetchOrderByExternalId(externalId) {
  const res = await fetch(`${API_BASE}/api/orders/external/${encodeURIComponent(externalId)}`);
  if (!res.ok) {
    const err = await res.text().catch(() => 'Failed to fetch order');
    throw new Error(err);
  }
  return res.json();
}

// Create an order (guest or authenticated)
export async function createOrder(items, total, shipping = null, contact = null, token = '') {
  const res = await fetch(`${API_BASE}/api/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify({ items, total, shipping, contact }),
  });
  if (!res.ok) {
    const err = await res.text().catch(() => 'Failed to create order');
    throw new Error(err);
  }
  return res.json();
}

// Paystack: initialize a transaction
export async function createPaystackTransaction(email, amount, reference, metadata = {}) {
  const res = await fetch(`${API_BASE}/api/paystack/initialize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, amount, reference, metadata }),
  });
  if (!res.ok) {
    const err = await res.text().catch(() => 'Failed to initialize Paystack transaction');
    throw new Error(err);
  }
  return res.json();
}

export async function verifyPaystackTransaction(reference) {
  const res = await fetch(`${API_BASE}/api/paystack/verify/${encodeURIComponent(reference)}`);
  if (!res.ok) {
    const err = await res.text().catch(() => 'Failed to verify Paystack transaction');
    throw new Error(err);
  }
  return res.json();
}