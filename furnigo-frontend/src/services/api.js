import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('furnigo_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('furnigo_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ========== Auth API ==========
export const authAPI = {
  firebaseLogin: (data) => api.post('/auth/firebase', data),
  googleLogin: (data) => api.post('/auth/google', data),
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  completeProfile: (data) => api.patch('/auth/complete-profile', data),
};

// ========== User API ==========
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.patch('/users/profile', data),
  uploadAvatar: (formData) => api.patch('/users/avatar', formData),
  submitKYC: (formData) => api.post('/users/kyc', formData),
  getUser: (userId) => api.get(`/users/${userId}`),
};

// ========== Listings API ==========
export const listingsAPI = {
  getAll: (params) => api.get('/listings', { params }),
  getById: (id) => api.get(`/listings/${id}`),
  create: (formData) => api.post('/listings', formData),
  update: (id, data) => api.patch(`/listings/${id}`, data),
  delete: (id) => api.delete(`/listings/${id}`),
  getMyListings: () => api.get('/listings/my/listings'),
  report: (id, data) => api.post(`/listings/${id}/report`, data),
};

// ========== Bookings API ==========
export const bookingsAPI = {
  create: (data) => api.post('/bookings', data),
  getById: (id) => api.get(`/bookings/${id}`),
  getMyBookings: (params) => api.get('/bookings/my', { params }),
  getOwnerBookings: (params) => api.get('/bookings/owner', { params }),
  updateStatus: (id, data) => api.patch(`/bookings/${id}/status`, data),
  cancel: (id, data) => api.patch(`/bookings/${id}/cancel`, data),
  calculatePrice: (params) => api.get('/bookings/calculate', { params }),
};

// ========== Payments API ==========
export const paymentsAPI = {
  createRentOrder: (data) => api.post('/payments/create-rent-order', data),
  createDepositOrder: (data) => api.post('/payments/create-deposit-order', data),
  verifyPayment: (data) => api.post('/payments/verify', data),
  getTransactions: () => api.get('/payments/my-transactions'),
};

// ========== Reviews API ==========
export const reviewsAPI = {
  create: (data) => api.post('/reviews', data),
  getByListing: (listingId) => api.get(`/reviews/listing/${listingId}`),
};

// ========== Admin API ==========
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateKYC: (userId, data) => api.patch(`/admin/users/${userId}/kyc`, data),
  banUser: (userId, data) => api.patch(`/admin/users/${userId}/ban`, data),
  getListings: (params) => api.get('/admin/listings', { params }),
  updateListingStatus: (listingId, data) => api.patch(`/admin/listings/${listingId}/status`, data),
  featureListing: (listingId, data) => api.patch(`/admin/listings/${listingId}/feature`, data),
  getBookings: (params) => api.get('/admin/bookings', { params }),
  getPendingKYC: () => api.get('/admin/kyc/pending'),
  getRevenue: () => api.get('/admin/revenue'),
};

// ========== Chat API ==========
export const chatAPI = {
  createRoom: (data) => api.post('/chat/room', data),
  getRooms: () => api.get('/chat/rooms'),
  getMessages: (roomId, params) => api.get(`/chat/room/${roomId}/messages`, { params }),
  sendMessage: (roomId, data) => api.post(`/chat/room/${roomId}/message`, data),
};

// ========== Wishlist API ==========
export const wishlistAPI = {
  get: () => api.get('/wishlist'),
  toggle: (listingId) => api.post(`/wishlist/toggle/${listingId}`),
};

// ========== Notifications API ==========
export const notificationsAPI = {
  get: () => api.get('/notifications'),
  markAllRead: () => api.patch('/notifications/read-all'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
};

export default api;
