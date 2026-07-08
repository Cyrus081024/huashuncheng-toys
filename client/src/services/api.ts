/**
 * API 服务 - 封装所有后端接口调用
 */
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

// 请求拦截器 - 自动附加 Token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器 - 统一错误处理
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    return Promise.reject(err);
  }
);

// ==================== 认证 ====================

export const authAPI = {
  login: (username: string, password: string) =>
    api.post('/auth/login', { username, password }),
  register: (username: string, password: string, email: string) =>
    api.post('/auth/register', { username, password, email }),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data: any) => api.put('/auth/profile', data),
};

// ==================== 商品 ====================

export const productAPI = {
  getList: (params?: any) => api.get('/products', { params }),
  getDetail: (id: number) => api.get(`/products/${id}`),
  getRecommended: () => api.get('/products/recommended'),
  getCategories: () => api.get('/products/categories/list'),
};

// ==================== 购物车 ====================

export const cartAPI = {
  getList: () => api.get('/cart'),
  add: (product_id: number, quantity: number = 1) =>
    api.post('/cart/add', { product_id, quantity }),
  updateQuantity: (id: number, quantity: number) =>
    api.put(`/cart/${id}`, { quantity }),
  remove: (id: number) => api.delete(`/cart/${id}`),
  clear: () => api.delete('/cart'),
};

// ==================== 订单 ====================

export const orderAPI = {
  create: (data: any) => api.post('/orders/create', data),
  getList: (params?: any) => api.get('/orders', { params }),
  getDetail: (id: number) => api.get(`/orders/${id}`),
  cancel: (id: number) => api.put(`/orders/${id}/cancel`),
  complete: (id: number) => api.put(`/orders/${id}/complete`),
};

// ==================== 管理后台 ====================

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  // 商品
  getProducts: (params?: any) => api.get('/admin/products', { params }),
  createProduct: (data: any) => api.post('/admin/products', data),
  updateProduct: (id: number, data: any) => api.put(`/admin/products/${id}`, data),
  deleteProduct: (id: number) => api.delete(`/admin/products/${id}`),
  // 订单
  getOrders: (params?: any) => api.get('/admin/orders', { params }),
  updateOrderStatus: (id: number, status: string) =>
    api.put(`/admin/orders/${id}/status`, { status }),
  // 用户
  getUsers: (params?: any) => api.get('/admin/users', { params }),
  // 分类
  getCategories: () => api.get('/admin/categories'),
  createCategory: (data: any) => api.post('/admin/categories', data),
  updateCategory: (id: number, data: any) => api.put(`/admin/categories/${id}`, data),
};

// ==================== 上传 ====================

export const uploadAPI = {
  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export default api;
