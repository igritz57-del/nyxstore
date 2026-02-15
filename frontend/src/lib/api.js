import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const api = axios.create({ baseURL: API });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nyx_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('nyx_token');
      localStorage.removeItem('nyx_user');
    }
    return Promise.reject(err);
  }
);

// Auth
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
};

// Products
export const productsAPI = {
  list: (category) => api.get('/products', { params: { category } }),
  get: (slug) => api.get(`/products/${slug}`),
};

// Orders
export const ordersAPI = {
  create: (data) => api.post('/orders', data),
  get: (id) => api.get(`/orders/${id}`),
  myOrders: () => api.get('/my-orders'),
};

// Payments
export const paymentsAPI = {
  get: (id) => api.get(`/payments/${id}`),
  simulateApproval: (id) => api.post(`/payments/${id}/simulate-approval`),
};

// Categories
export const categoriesAPI = {
  list: () => api.get('/categories'),
};

// Admin
export const adminAPI = {
  dashboard: () => api.get('/admin/dashboard'),
  products: () => api.get('/admin/products'),
  createProduct: (data) => api.post('/admin/products', data),
  updateProduct: (id, data) => api.put(`/admin/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/admin/products/${id}`),
  getStock: (productId) => api.get(`/admin/stock/${productId}`),
  addStock: (data) => api.post('/admin/stock', data),
  orders: (status) => api.get('/admin/orders', { params: { status } }),
};

export default api;
