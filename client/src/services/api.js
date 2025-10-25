/**
 * API Service for MoodMeal Application
 * Handles all HTTP requests to the backend server
 */

import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('moodmeal_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('moodmeal_token');
      localStorage.removeItem('moodmeal_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  async login(data) {
    const response = await api.post('/users/login', data);
    // Backend returns { status: 'success', data: { user, token } }
    // Return the inner data object so AuthContext receives { user, token }
    return response.data.data;
  },

  async register(data) {
    const response = await api.post('/users/register', data);
    // Backend returns { status: 'success', data: { user, token } }
    // Return the inner data object so AuthContext receives { user, token }
    return response.data.data;
  },

  async getProfile() {
    const response = await api.get('/users/profile');
    return response.data;
  },

  async updateProfile(data) {
    const response = await api.put('/users/profile', data);
    return response.data;
  },

  async getUserStats(days = 30) {
    const response = await api.get(`/users/stats?days=${days}`);
    return response.data;
  }
};

// Mood API
export const moodAPI = {
  async createMood(data) {
    const response = await api.post('/moods', data);
    return response.data;
  },

  async getMoods(filters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, value.toString());
      }
    });
    
    const response = await api.get(`/moods?${params}`);
    return response.data;
  },

  async chooseMeal(moodId, mealId) {
    const response = await api.put(`/moods/${moodId}/choose-meal`, { mealId });
    return response.data;
  },

  async rateMood(moodId, satisfactionRating) {
    const response = await api.put(`/moods/${moodId}/rate`, { satisfactionRating });
    return response.data;
  },

  async getMoodTypes() {
    const response = await api.get('/moods/types/available');
    return response.data;
  }
};

// Meal API
export const mealAPI = {
  async getMeals(filters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          params.append(key, value.join(','));
        } else {
          params.append(key, value.toString());
        }
      }
    });
    
    const response = await api.get(`/meals?${params}`);
    return response.data;
  },

  async getMeal(id) {
    const response = await api.get(`/meals/${id}`);
    return response.data;
  },

  async getMealSuggestions(moodType, options = {}) {
    const params = new URLSearchParams();
    Object.entries(options).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          params.append(key, value.join(','));
        } else {
          params.append(key, value.toString());
        }
      }
    });
    
    const response = await api.get(`/meals/suggestions/${moodType}?${params}`);
    return response.data;
  },

  async getPopularMeals(limit = 10) {
    const response = await api.get(`/meals/popular?limit=${limit}`);
    return response.data;
  },

  async addToFavorites(mealId) {
    const response = await api.post(`/meals/${mealId}/favorite`);
    return response.data;
  },

  async removeFromFavorites(mealId) {
    const response = await api.delete(`/meals/${mealId}/favorite`);
    return response.data;
  },

  async getFavorites() {
    const response = await api.get('/meals/user/favorites');
    return response.data;
  }
};

// Error handling utility
export const handleApiError = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.message) {
    return error.message;
  }
  return 'An unexpected error occurred';
};

// Token management utilities
export const tokenUtils = {
  setToken: (token) => {
    localStorage.setItem('moodmeal_token', token);
  },
  
  getToken: () => {
    return localStorage.getItem('moodmeal_token');
  },
  
  removeToken: () => {
    localStorage.removeItem('moodmeal_token');
  },
  
  setUser: (user) => {
    localStorage.setItem('moodmeal_user', JSON.stringify(user));
  },
  
  getUser: () => {
    const userStr = localStorage.getItem('moodmeal_user');
    return userStr ? JSON.parse(userStr) : null;
  },
  
  removeUser: () => {
    localStorage.removeItem('moodmeal_user');
  },
  
  clearAuth: () => {
    localStorage.removeItem('moodmeal_token');
    localStorage.removeItem('moodmeal_user');
  }
};

export default api;
