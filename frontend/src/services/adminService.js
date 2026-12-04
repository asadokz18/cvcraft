import api from './api';

export const adminService = {
  dashboard: () => api.get('/admin/dashboard'),
  users: (params) => api.get('/admin/users', { params }),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  cvs: (params) => api.get('/admin/cvs', { params }),
  deleteCV: (id) => api.delete(`/admin/cvs/${id}`),
  templates: () => api.get('/admin/templates'),
  settings: () => api.get('/admin/settings'),
  updateSettings: (data) => api.put('/admin/settings', data),
  testEmail: (to) => api.post('/admin/settings/test-email', { to }),
};
