import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem('auth-storage');
      const token = stored ? JSON.parse(stored)?.state?.token : null;
      if (token) config.headers.Authorization = `Bearer ${token}`;
    } catch {
      // ignore parse errors
    }
  }
  return config;
});

// Auth
export const register = (data: {
  name: string;
  email: string;
  password: string;
  role?: string;
  phone?: string;
}) => api.post('/auth/register', data);

export const login = (data: { email: string; password: string }) =>
  api.post('/auth/login', data);

export const getMe = () => api.get('/auth/me');

export const updateProfile = (data: object) => api.put('/auth/profile', data);

// Products
export const getProducts = (params?: Record<string, string | number>) =>
  api.get('/products', { params });

export const getMyProducts = () => api.get('/products/mine');

export const getProduct = (id: string) => api.get(`/products/${id}`);

export const createProduct = (data: FormData) =>
  api.post('/products', data, { headers: { 'Content-Type': 'multipart/form-data' } });

export const updateProduct = (id: string, data: FormData) =>
  api.put(`/products/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });

export const deleteProduct = (id: string) => api.delete(`/products/${id}`);

export const reviewProduct = (id: string, data: { rating: number; comment: string }) =>
  api.post(`/products/${id}/review`, data);

// Wigs
export const getWigs = (params?: Record<string, string | number>) =>
  api.get('/wigs', { params });

export const getWig = (id: string) => api.get(`/wigs/${id}`);

export const createWig = (data: FormData) =>
  api.post('/wigs', data, { headers: { 'Content-Type': 'multipart/form-data' } });

export const updateWig = (id: string, data: FormData) =>
  api.put(`/wigs/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });

export const deleteWig = (id: string) => api.delete(`/wigs/${id}`);

export const reviewWig = (id: string, data: { rating: number; comment: string }) =>
  api.post(`/wigs/${id}/review`, data);

// Orders
export const createOrder = (data: object) => api.post('/orders', data);
export const getMyOrders = () => api.get('/orders/my');
export const getSellerOrders = () => api.get('/orders/seller');
export const getOrder = (id: string) => api.get(`/orders/${id}`);
export const updateOrderStatus = (id: string, status: string) =>
  api.put(`/orders/${id}/status`, { status });

// Rentals
export const createRental = (data: object) => api.post('/rentals', data);
export const getMyRentals = () => api.get('/rentals/my');
export const getOwnerRentals = () => api.get('/rentals/owner');
export const getRental = (id: string) => api.get(`/rentals/${id}`);
export const returnRental = (id: string) => api.put(`/rentals/${id}/return`);

// Payments
export const initializePayment = (data: {
  type: 'order' | 'rental';
  id: string;
  callbackUrl?: string;
}) => api.post('/payments/initialize', data);

export const verifyPayment = (reference: string) =>
  api.get(`/payments/verify/${reference}`);

// Public order tracking
export const trackOrder = (id: string) => api.get(`/orders/${id}/track`);

// Admin
export const adminGetStats = () => api.get('/admin/stats');

export const adminGetUsers = (params?: Record<string, string | number>) =>
  api.get('/admin/users', { params });

export const adminUpdateUserRole = (id: string, role: string) =>
  api.put(`/admin/users/${id}/role`, { role });

export const adminDeleteUser = (id: string) => api.delete(`/admin/users/${id}`);

export const adminGetProducts = (params?: Record<string, string | number>) =>
  api.get('/admin/products', { params });

export const adminGetPendingProducts = () => api.get('/admin/products/pending');

export const adminCreateProduct = (data: FormData) =>
  api.post('/admin/products', data, { headers: { 'Content-Type': 'multipart/form-data' } });

export const adminUpdateProduct = (id: string, data: FormData) =>
  api.put(`/admin/products/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });

export const adminApproveProduct = (id: string) => api.put(`/admin/products/${id}/approve`);

export const adminRejectProduct = (id: string, reason: string) =>
  api.put(`/admin/products/${id}/reject`, { reason });

export const adminDeleteProduct = (id: string) => api.delete(`/admin/products/${id}`);

export const adminGetWigs = (params?: Record<string, string | number>) =>
  api.get('/admin/wigs', { params });

export const adminDeleteWig = (id: string) => api.delete(`/admin/wigs/${id}`);

export const adminGetOrders = (params?: Record<string, string | number>) =>
  api.get('/admin/orders', { params });

export const adminUpdateOrderStatus = (id: string, status: string) =>
  api.put(`/admin/orders/${id}/status`, { status });

export const adminUpdateOrderLogistics = (id: string, data: object) =>
  api.put(`/admin/orders/${id}/logistics`, data);

export const adminGetRentals = (params?: Record<string, string | number>) =>
  api.get('/admin/rentals', { params });

export const adminUpdateRentalStatus = (id: string, status: string) =>
  api.put(`/admin/rentals/${id}/status`, { status });

export default api;
