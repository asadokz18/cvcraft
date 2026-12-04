import api from './api';

export const userService = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  changePassword: (data) => api.put('/users/password', data),
  uploadAvatar: (file) => {
    const form = new FormData();
    form.append('image', file);
    return api.post('/users/avatar', form);
  },
  deleteAccount: (password) => api.delete('/users/account', { data: { password } }),
  getSavedTemplates: () => api.get('/users/saved-templates'),
  toggleSavedTemplate: (id) => api.post(`/users/saved-templates/${id}`),
};
