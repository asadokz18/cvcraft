import api from './api';

export const categoryService = {
  list: (params) => api.get('/categories', { params }),
  get: (idOrSlug) => api.get(`/categories/${idOrSlug}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  remove: (id) => api.delete(`/categories/${id}`),
};

export const templateService = {
  list: (params) => api.get('/templates', { params }),
  get: (idOrSlug) => api.get(`/templates/${idOrSlug}`),
  create: (data) => api.post('/templates', data),
  update: (id, data) => api.put(`/templates/${id}`, data),
  remove: (id) => api.delete(`/templates/${id}`),
};
