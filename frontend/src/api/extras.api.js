import api from './axiosInstance';

export const wishlistApi = {
  list: () => api.get('/wishlist'),
  add: (courseId) => api.post('/wishlist', { courseId }),
  remove: (courseId) => api.delete(`/wishlist/${courseId}`),
};

export const reviewsApi = {
  upsert: (courseId, rating, comment) => api.post('/reviews', { courseId, rating, comment }),
  remove: (id) => api.delete(`/reviews/${id}`),
};

export const usersApi = {
  updateProfile: (payload) => api.patch('/users/me', payload),
  changePassword: (currentPassword, newPassword) =>
    api.patch('/users/me/password', { currentPassword, newPassword }),
  applyForInstructor: (message) => api.post('/users/me/instructor-application', { message }),
};

export const notificationsApi = {
  list: () => api.get('/notifications'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
};

export const certificatesApi = {
  mine: () => api.get('/certificates'),
  getById: (id) => api.get(`/certificates/${id}`),
  downloadPdf: (id) => api.get(`/certificates/${id}/pdf`, { responseType: 'blob' }),
};

export const newsletterApi = {
  subscribe: (email) => api.post('/newsletter', { email }),
};

export const quizApi = {
  listForCourse: (courseId) => api.get(`/courses/${courseId}/quizzes`),
  create: (courseId, payload) => api.post(`/courses/${courseId}/quizzes`, payload),
  remove: (id) => api.delete(`/quizzes/${id}`),
  addQuestion: (quizId, payload) => api.post(`/quizzes/${quizId}/questions`, payload),
  removeQuestion: (id) => api.delete(`/questions/${id}`),
  getForLearner: (id) => api.get(`/quizzes/${id}`),
  submitAttempt: (id, answers) => api.post(`/quizzes/${id}/attempts`, { answers }),
};

export const curriculumApi = {
  createSection: (courseId, payload) => api.post(`/courses/${courseId}/sections`, payload),
  updateSection: (id, payload) => api.put(`/sections/${id}`, payload),
  deleteSection: (id) => api.delete(`/sections/${id}`),
  createLesson: (sectionId, payload) => api.post(`/sections/${sectionId}/lessons`, payload),
  updateLesson: (id, payload) => api.put(`/lessons/${id}`, payload),
  deleteLesson: (id) => api.delete(`/lessons/${id}`),
};

export const adminApi = {
  dashboard: () => api.get('/admin/dashboard'),
  sales: () => api.get('/admin/sales'),
  listAllCourses: () => api.get('/admin/courses'),
  listAllCertificates: () => api.get('/admin/certificates'),
  listAllReviews: () => api.get('/admin/reviews'),
  listUsers: (params) => api.get('/admin/users', { params }),
  suspendUser: (id) => api.patch(`/admin/users/${id}/suspend`),
  activateUser: (id) => api.patch(`/admin/users/${id}/activate`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  listCoupons: () => api.get('/admin/coupons'),
  createCoupon: (payload) => api.post('/admin/coupons', payload),
  deactivateCoupon: (id) => api.patch(`/admin/coupons/${id}/deactivate`),
  listInstructorApplications: () => api.get('/admin/instructor-applications'),
  approveInstructor: (id) => api.patch(`/admin/users/${id}/approve-instructor`),
  rejectInstructor: (id) => api.patch(`/admin/users/${id}/reject-instructor`),
};
