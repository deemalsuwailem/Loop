/**
 * services/api.ts
 * Central API client for Loop Event Management backend.
 * All screens import from here — no more direct store/data.ts usage for network calls.
 */
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Resolves the backend host automatically:
 *
 * Development (Expo Go / dev client):
 *   expo-constants exposes the bundler address as hostUri ("<ip>:<port>").
 *   We strip the port and use that IP — works on any machine, any network,
 *   physical device or simulator, without any manual configuration.
 *
 * Android emulator (no bundler hint):
 *   Falls back to 10.0.2.2 — the standard alias for the host machine
 *   inside an Android emulator.
 *
 * iOS simulator (no bundler hint):
 *   Falls back to localhost.
 *
 * Production builds:
 *   hostUri is undefined in standalone builds. Set the env var
 *   EXPO_PUBLIC_API_HOST to your deployed server's hostname/IP before
 *   building, e.g. EXPO_PUBLIC_API_HOST=api.myapp.com
 */
const getApiHost = (): string => {
  // Production override — set EXPO_PUBLIC_API_HOST when building for release
  if (process.env.EXPO_PUBLIC_API_HOST) {
    return process.env.EXPO_PUBLIC_API_HOST;
  }

  // expoConfig.hostUri is "<ip>:<port>" when running via Expo's dev server
  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as any).manifest?.debuggerHost;

  if (hostUri) {
    return hostUri.split(':')[0]; // strip the port, keep only the IP
  }

  // Android emulator reaches the host machine via this well-known alias
  if (Platform.OS === 'android') return '10.0.2.2';

  return 'localhost';
};

export const API_HOST = getApiHost();
export const BASE_URL = `http://${API_HOST}:5001`;
export const API_BASE_URL = `${BASE_URL}/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000
});

// Attach JWT to every request automatically
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),

  register: (firstName: string, lastName: string, email: string, password: string, organization?: string) =>
    api.post('/auth/register', { firstName, lastName, email, password, organization }),

  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),

  resetPassword: (token: string, password: string) =>
    api.post('/auth/reset-password', { token, password }),
};

// ─── Events ───────────────────────────────────────────────────────────────────
export const eventsApi = {
  getAll: (params?: { category?: string; search?: string; sort?: string }) =>
    api.get('/events', { params }),

  getById: (id: string) =>
    api.get(`/events/${id}`),

  getByCategory: (category: string) =>
    api.get(`/events/category/${category}`),

  getAllAdmin: () =>
    api.get('/events/admin/all'),

  create: (data: Record<string, unknown>) =>
    api.post('/events', data),

  update: (id: string, data: Record<string, unknown>) =>
    api.put(`/events/${id}`, data),

  delete: (id: string) =>
    api.delete(`/events/${id}`),

  updateStatus: (id: string, status: 'Approved' | 'Rejected', rejectionReason?: string) =>
    api.patch(`/events/${id}/status`, { status, rejectionReason }),

  register: (id: string) =>
    api.post(`/events/${id}/register`),

  toggleSave: (id: string) =>
    api.post(`/events/${id}/save`),

  fund: (id: string, amount: number) =>
    api.post(`/events/${id}/fund`, { amount }),
};

// ─── Organizers ───────────────────────────────────────────────────────────────
export const organizersApi = {
  getAll: () =>
    api.get('/organizers'),

  getById: (id: string) =>
    api.get(`/organizers/${id}`),

  update: (id: string, data: Record<string, unknown>) =>
    api.put(`/organizers/${id}`, data),

  follow: (id: string) =>
    api.post(`/organizers/${id}/follow`),

  getEvents: (id: string) =>
    api.get(`/organizers/${id}/events`),
};

// ─── Users ────────────────────────────────────────────────────────────────────
export const usersApi = {
  getMe: () =>
    api.get('/users/me'),

  updateMe: (data: Record<string, unknown>) =>
    api.put('/users/me', data),

  changePassword: (data: Record<string, unknown>) =>
    api.put('/users/me/change-password', data),

  getRegisteredEvents: () =>
    api.get('/users/me/registered-events'),

  getSavedEvents: () =>
    api.get('/users/me/saved-events'),
};

// ─── Updates ──────────────────────────────────────────────────────────────────
export const updatesApi = {
  getAll: () =>
    api.get('/updates'),

  getByOrganizer: (organizerId: string) =>
    api.get(`/updates/organizer/${organizerId}`),

  create: (content: string) =>
    api.post('/updates', { content }),

  update: (id: string, content: string) =>
    api.put(`/updates/${id}`, { content }),

  delete: (id: string) =>
    api.delete(`/updates/${id}`),
};

// ─── Notifications ────────────────────────────────────────────────────────────
export const notificationsApi = {
  getAll: () =>
    api.get('/notifications'),

  markRead: (id: string) =>
    api.patch(`/notifications/${id}/read`),

  markAllRead: () =>
    api.patch('/notifications/mark-all-read'),
};

// ─── Admin ────────────────────────────────────────────────────────────────────
export const adminApi = {
  getStats: () =>
    api.get('/admin/stats'),
};

// ─── Upload ───────────────────────────────────────────────────────────────────
export const uploadApi = {
  uploadImage: (formData: FormData) =>
    api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),
};

// ─── Token helpers ────────────────────────────────────────────────────────────
export const saveToken = (token: string) => AsyncStorage.setItem('token', token);
export const getToken = () => AsyncStorage.getItem('token');
export const clearToken = () => AsyncStorage.removeItem('token');

export default api;
