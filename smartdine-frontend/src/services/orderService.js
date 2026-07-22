import api from './api';

export const orderService = {
  placeOrder: (data) => api.post('/orders', data),
  getStatus: (id) => api.get(`/orders/${id}/status`),
  cancelOrder: (id) => api.delete(`/orders/${id}/cancel`),

  // Chef
  getActiveOrders: () => api.get('/orders/active'),
  updateStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),

  // Waiter
  getReadyOrders: () => api.get('/orders/ready'),
  serveOrder: (id) => api.patch(`/orders/${id}/serve`),

  // Admin
  getAllOrders: () => api.get('/orders/all'),
};

export const adminService = {
  getAnalytics: () => api.get('/admin/analytics'),

  // Food
  getFoods: () => api.get('/menu/foods'),
  addFood: (data) => api.post('/admin/foods', data),
  updateFood: (id, data) => api.put(`/admin/foods/${id}`, data),
  deleteFood: (id) => api.delete(`/admin/foods/${id}`),

  // Category
  getCategories: () => api.get('/admin/categories'),
  addCategory: (data) => api.post('/admin/categories', data),
  deleteCategory: (id) => api.delete(`/admin/categories/${id}`),

  // Tables
  getTables: () => api.get('/admin/tables'),
  addTable: (data) => api.post('/admin/tables', data),
  deleteTable: (id) => api.delete(`/admin/tables/${id}`),

  // Staff
  getChefs: () => api.get('/admin/chefs'),
  getWaiters: () => api.get('/admin/waiters'),
  addStaff: (data) => api.post('/admin/staff', data),
  updateStaff: (id, data) => api.put(`/admin/staff/${id}`, data),
  deleteStaff: (id) => api.delete(`/admin/staff/${id}`),
};
