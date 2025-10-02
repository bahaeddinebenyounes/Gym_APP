// lib/api.js
import axios from 'axios';
import Cookies from 'js-cookie';

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/',
  timeout: 10000,
});

// Always get token from cookies
// Get token from cookies first, fallback to localStorage
const getAuthToken = () => {
  const cookieToken = Cookies.get('token');
  const localToken = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
  const token = cookieToken || localToken || null;
  
  // Debug logging
  if (typeof window !== 'undefined') {
    console.log('Getting auth token:', {
      fromCookie: !!cookieToken,
      fromLocalStorage: !!localToken,
      finalToken: token ? `${token.substring(0, 15)}...` : 'NONE'
    });
  }
  
  return token;
};
// Attach token to every request
api.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Token ${token}`; // ✅ if using DRF TokenAuth
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // clear cookies
      Cookies.remove('token', { path: '/' });
      Cookies.remove('userRole', { path: '/' });

      // redirect to login (your correct page)
      if (typeof window !== 'undefined') {
        window.location.href = '/auth/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
