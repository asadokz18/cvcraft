import api from './api';

export const settingsService = { get: () => api.get('/settings') };
export const statsService = { public: () => api.get('/stats/public') };
export const aiService = { suggest: (data) => api.post('/ai/summary', data) };
export const uploadService = {
  image: (file, type = 'photo') => {
    const form = new FormData();
    form.append('image', file);
    return api.post(`/upload/image?type=${type}`, form);
  },
};
export const importService = {
  pdf: (file) => {
    const form = new FormData();
    form.append('pdf', file);
    return api.post('/import/pdf', form);
  },
};
