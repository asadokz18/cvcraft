import api from './api';

/** Only send fields the API accepts. */
const payload = (cv) => {
  const { _id, user, createdAt, updatedAt, downloads, lastEditedAt, __v, ...rest } = cv;
  return rest;
};

export const cvService = {
  list: (params) => api.get('/cvs', { params }),
  get: (id) => api.get(`/cvs/${id}`),
  create: (cv) => api.post('/cvs', payload(cv)),
  update: (id, cv) => api.put(`/cvs/${id}`, payload(cv)),
  remove: (id) => api.delete(`/cvs/${id}`),
  duplicate: (id) => api.post(`/cvs/${id}/duplicate`),
  trackDownload: (id) => (id ? api.post(`/cvs/${id}/download`) : api.post('/stats/download')).catch(() => null),
};
