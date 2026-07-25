import api from './axiosInstance';

export const coursesApi = {
  list: (params) => api.get('/courses', { params }),
  mine: () => api.get('/courses/mine'),
  getById: (id) => api.get(`/courses/${id}`),
  create: (payload) => api.post('/courses', payload),
  update: (id, payload) => api.put(`/courses/${id}`, payload),
  remove: (id) => api.delete(`/courses/${id}`),
  publish: (id) => api.patch(`/courses/${id}/publish`),
  unpublish: (id) => api.patch(`/courses/${id}/unpublish`),
};

export const categoriesApi = {
  list: () => api.get('/categories'),
};

export const enrollmentsApi = {
  mine: () => api.get('/enrollments'),
  enrollFree: (courseId) => api.post('/enrollments', { courseId }),
  getOne: (id) => api.get(`/enrollments/${id}`),
  updateProgress: (id, payload) => api.post(`/enrollments/${id}/progress`, payload),
};

export const paymentsApi = {
  checkout: (payload) => api.post('/payments/create', payload),
  verify: (orderId) => api.post('/payments/verify', { orderId }),
  history: () => api.get('/payments/history'),
};
