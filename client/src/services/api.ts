/**
 * API Service for MoodMeal Application
 * Handles all HTTP requests to the backend server
 */

import axios, { AxiosInstance, AxiosResponse } from 'axios';
import {
  ApiResponse,
  PaginatedResponse,
  User,
  Mood,
  Meal,
  LoginData,
  RegisterData,
  CreateMoodData,
  MoodFilters,
  MealFilters,
  AuthResponse,
  UserStats,
  MoodTypeInfo
} from '../types';

// Create axios instance with base configuration
const api: AxiosInstance = axios.create({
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
  async login(data: LoginData): Promise<AuthResponse> {
    const response: AxiosResponse<AuthResponse> = await api.post('/users/login', data);
    return response.data;
  },

  async register(data: RegisterData): Promise<AuthResponse> {
    const response: AxiosResponse<AuthResponse> = await api.post('/users/register', data);
    return response.data;
  },

  async getProfile(): Promise<ApiResponse<{ user: User }>> {
    const response: AxiosResponse<ApiResponse<{ user: User }>> = await api.get('/users/profile');
    return response.data;
  },

  async updateProfile(data: Partial<User>): Promise<ApiResponse<{ user: User }>> {
    const response: AxiosResponse<ApiResponse<{ user: User }>> = await api.put('/users/profile', data);
    return response.data;
  },

  async changePassword(data: { currentPassword: string; newPassword: string }): Promise<ApiResponse> {
    const response: AxiosResponse<ApiResponse> = await api.post('/users/change-password', data);
    return response.data;
  },

  async getUserStats(days: number = 30): Promise<ApiResponse<UserStats>> {
    const response: AxiosResponse<ApiResponse<UserStats>> = await api.get(`/users/stats?days=${days}`);
    return response.data;
  },

  async deleteAccount(): Promise<ApiResponse> {
    const response: AxiosResponse<ApiResponse> = await api.delete('/users/account');
    return response.data;
  }
};

// Mood API
export const moodAPI = {
  async createMood(data: CreateMoodData): Promise<ApiResponse<{ mood: Mood }>> {
    const response: AxiosResponse<ApiResponse<{ mood: Mood }>> = await api.post('/moods', data);
    return response.data;
  },

  async getMoods(filters: MoodFilters & { page?: number; limit?: number } = {}): Promise<PaginatedResponse<{ moods: Mood[] }>> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, value.toString());
      }
    });
    
    const response: AxiosResponse<PaginatedResponse<{ moods: Mood[] }>> = await api.get(`/moods?${params}`);
    return response.data;
  },

  async getMood(id: string): Promise<ApiResponse<{ mood: Mood }>> {
    const response: AxiosResponse<ApiResponse<{ mood: Mood }>> = await api.get(`/moods/${id}`);
    return response.data;
  },

  async chooseMeal(moodId: string, mealId: string): Promise<ApiResponse<{ mood: Mood }>> {
    const response: AxiosResponse<ApiResponse<{ mood: Mood }>> = await api.put(`/moods/${moodId}/choose-meal`, { mealId });
    return response.data;
  },

  async rateMood(moodId: string, satisfactionRating: number): Promise<ApiResponse<{ mood: Mood }>> {
    const response: AxiosResponse<ApiResponse<{ mood: Mood }>> = await api.put(`/moods/${moodId}/rate`, { satisfactionRating });
    return response.data;
  },

  async deleteMood(id: string): Promise<ApiResponse> {
    const response: AxiosResponse<ApiResponse> = await api.delete(`/moods/${id}`);
    return response.data;
  },

  async getMoodStats(days: number = 30): Promise<ApiResponse<any>> {
    const response: AxiosResponse<ApiResponse<any>> = await api.get(`/moods/stats/overview?days=${days}`);
    return response.data;
  },

  async getMoodTypes(): Promise<ApiResponse<{ moodTypes: MoodTypeInfo[] }>> {
    const response: AxiosResponse<ApiResponse<{ moodTypes: MoodTypeInfo[] }>> = await api.get('/moods/types/available');
    return response.data;
  }
};

// Meal API
export const mealAPI = {
  async getMeals(filters: MealFilters & { page?: number; limit?: number } = {}): Promise<PaginatedResponse<{ meals: Meal[] }>> {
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
    
    const response: AxiosResponse<PaginatedResponse<{ meals: Meal[] }>> = await api.get(`/meals?${params}`);
    return response.data;
  },

  async getMeal(id: string): Promise<ApiResponse<{ meal: Meal }>> {
    const response: AxiosResponse<ApiResponse<{ meal: Meal }>> = await api.get(`/meals/${id}`);
    return response.data;
  },

  async getMealSuggestions(moodType: string, options: any = {}): Promise<ApiResponse<{ moodType: string; suggestions: Meal[]; count: number }>> {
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
    
    const response: AxiosResponse<ApiResponse<{ moodType: string; suggestions: Meal[]; count: number }>> = 
      await api.get(`/meals/suggestions/${moodType}?${params}`);
    return response.data;
  },

  async getPopularMeals(limit: number = 10): Promise<ApiResponse<{ meals: Meal[] }>> {
    const response: AxiosResponse<ApiResponse<{ meals: Meal[] }>> = await api.get(`/meals/popular?limit=${limit}`);
    return response.data;
  },

  async addToFavorites(mealId: string): Promise<ApiResponse> {
    const response: AxiosResponse<ApiResponse> = await api.post(`/meals/${mealId}/favorite`);
    return response.data;
  },

  async removeFromFavorites(mealId: string): Promise<ApiResponse> {
    const response: AxiosResponse<ApiResponse> = await api.delete(`/meals/${mealId}/favorite`);
    return response.data;
  },

  async getFavorites(): Promise<ApiResponse<{ favorites: Meal[] }>> {
    const response: AxiosResponse<ApiResponse<{ favorites: Meal[] }>> = await api.get('/meals/user/favorites');
    return response.data;
  },

  async getCategories(): Promise<ApiResponse<any>> {
    const response: AxiosResponse<ApiResponse<any>> = await api.get('/meals/categories/available');
    return response.data;
  },

  // Admin only
  async createMeal(data: Partial<Meal>): Promise<ApiResponse<{ meal: Meal }>> {
    const response: AxiosResponse<ApiResponse<{ meal: Meal }>> = await api.post('/meals', data);
    return response.data;
  },

  async updateMeal(id: string, data: Partial<Meal>): Promise<ApiResponse<{ meal: Meal }>> {
    const response: AxiosResponse<ApiResponse<{ meal: Meal }>> = await api.put(`/meals/${id}`, data);
    return response.data;
  },

  async deleteMeal(id: string): Promise<ApiResponse> {
    const response: AxiosResponse<ApiResponse> = await api.delete(`/meals/${id}`);
    return response.data;
  }
};

// Health check API
export const healthAPI = {
  async checkHealth(): Promise<ApiResponse> {
    const response: AxiosResponse<ApiResponse> = await api.get('/health');
    return response.data;
  }
};

// Error handling utility
export const handleApiError = (error: any): string => {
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
  setToken: (token: string) => {
    localStorage.setItem('moodmeal_token', token);
  },
  
  getToken: (): string | null => {
    return localStorage.getItem('moodmeal_token');
  },
  
  removeToken: () => {
    localStorage.removeItem('moodmeal_token');
  },
  
  setUser: (user: User) => {
    localStorage.setItem('moodmeal_user', JSON.stringify(user));
  },
  
  getUser: (): User | null => {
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
