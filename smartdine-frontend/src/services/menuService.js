import api from './api';

export const menuService = {
  getCategories: () => api.get('/menu/categories'),
  getFoods: (categoryId, search) => api.get('/menu/foods', { params: { categoryId, search } }),
  getFoodById: (id) => api.get(`/menu/foods/${id}`),
};
