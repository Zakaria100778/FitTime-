import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// iOS Simulator: http://localhost:5000/api
// Android Emulator: http://10.0.2.2:5000/api
// Physical device: http://YOUR_MACHINE_IP:5000/api
const BASE_URL = 'http://localhost:3001/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('fittime_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      await AsyncStorage.multiRemove(['fittime_token', 'fittime_user']);
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (username, password) =>
    api.post('/auth/login', { username, password }),
  register: (username, email, password) =>
    api.post('/auth/register', { username, email, password }),
  forgotPassword: (email) =>
    api.post('/auth/forgot-password', { email }),
  forgotPasswordPhone: (phone, username) =>
    api.post('/auth/forgot-password-phone', { phone, username }),
  verifyPhoneOtp: (phone, otp, username) =>
    api.post('/auth/verify-phone-otp', { phone, otp, username }),
  resetPassword: (token, newPassword) =>
    api.post('/auth/reset-password', { token, newPassword }),
  changePassword: (currentPassword, newPassword) =>
    api.put('/auth/change-password', { currentPassword, newPassword }),
};

export const workoutAPI = {
  generate: (availableMinutes, muscleGroups) =>
    api.post('/workout/generate', { availableMinutes, muscleGroups }),
  complete: (id) =>
    api.post(`/workout/complete/${id}`),
  getHistory: () =>
    api.get('/workout/history'),
  getWorkout: (id) =>
    api.get(`/workout/history/${id}`),
};

export const userAPI = {
  getProfile: () =>
    api.get('/user/profile'),
  changeEmail: (newEmail, password) =>
    api.put('/user/change-email', { newEmail, password }),
};

export default api;
