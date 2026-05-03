import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fittime_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 || err.response?.status === 403) {
      localStorage.removeItem('fittime_token');
      localStorage.removeItem('fittime_user');
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  register: (username, email, password, phone, fitnessLevel) => api.post('/auth/register', { username, email, password, phone, fitnessLevel }),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  forgotPasswordPhone: (phone, username) => api.post('/auth/forgot-password-phone', { phone, username }),
  verifyPhoneOtp: (phone, otp, username) => api.post('/auth/verify-phone-otp', { phone, otp, username }),
  resetPassword: (token, newPassword) => api.post('/auth/reset-password', { token, newPassword }),
  changePassword: (currentPassword, newPassword) => api.put('/auth/change-password', { currentPassword, newPassword }),
};

export const workoutAPI = {
  generate: (availableMinutes, muscleGroups) => api.post('/workout/generate', { availableMinutes, muscleGroups }),
  complete: (id) => api.post(`/workout/complete/${id}`),
  getHistory: () => api.get('/workout/history'),
};

export const userAPI = {
  getProfile: () => api.get('/user/profile'),
  changeEmail: (newEmail, password) => api.put('/user/change-email', { newEmail, password }),
  updatePhone: (phone, password) => api.put('/user/phone', { phone, password }),
  getProgress: () => api.get('/user/progress'),
  deleteAccount: (password) => api.delete('/user/account', { data: { password } }),
};

export const youtubeAPI = {
  getExerciseVideo: (name) => api.get(`/youtube/exercise?name=${encodeURIComponent(name)}`),
};

export default api;
