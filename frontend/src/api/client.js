const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3006').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// NestJS ValidationPipe returns { message: string[] | string }. Turn that into one readable string.
function readMessage(body, fallback) {
  if (!body) return fallback;
  if (Array.isArray(body.message)) return body.message.join('. ');
  return body.message || fallback;
}

async function request(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(localStorage.getItem('moss-wick-token') ? { Authorization: `Bearer ${localStorage.getItem('moss-wick-token')}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(`Can't reach the store server at ${BASE_URL}. Check that the backend is running.`, 0);
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }
  if (!res.ok) throw new ApiError(readMessage(data, `Request failed (${res.status})`), res.status);
  return data;
}

export const productsApi = {
  list: ({ search, tag } = {}) => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (tag) params.set('tag', tag);
    const qs = params.toString();
    return request(`/products${qs ? `?${qs}` : ''}`);
  },
  get: (id) => request(`/products/${id}`),
  create: (dto) => request('/products', { method: 'POST', body: dto }),
  update: (id, dto) => request(`/products/${id}`, { method: 'PATCH', body: dto }),
  remove: (id) => request(`/products/${id}`, { method: 'DELETE' }),
};

export const customersApi = {
  register: (dto) => request('/customers/register', { method: 'POST', body: dto }),
  login: (dto) => request('/customers/login', { method: 'POST', body: dto }),
  get: (id) => request(`/customers/${id}`),
  update: (id, dto) => request(`/customers/${id}`, { method: 'PATCH', body: dto }),
  remove: (id) => request(`/customers/${id}`, { method: 'DELETE' }),
};

export const ordersApi = {
  create: (dto) => request('/orders', { method: 'POST', body: dto }),
  list: () => request('/orders'),
};
