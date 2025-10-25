/**
 * Authentication Context for MoodMeal Application
 * Manages user authentication state and provides auth-related functions
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI, tokenUtils, handleApiError } from '../services/api';

// Create context
const AuthContext = createContext();

// Auth provider component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize auth state from localStorage
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const savedToken = tokenUtils.getToken();
        const savedUser = tokenUtils.getUser();

        if (savedToken && savedUser) {
          // Verify token is still valid by fetching profile
          const response = await authAPI.getProfile();
          setUser(response.data.user);
          setToken(savedToken);
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        // Token is invalid, clear storage
        tokenUtils.clearAuth();
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Login function
  const login = async (data) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await authAPI.login(data);
      // Backend returns { success: true, token: ..., user: ... }
      const { user: loggedInUser, token: authToken } = response;

      // Save to localStorage
      tokenUtils.setToken(authToken);
      tokenUtils.setUser(loggedInUser);

      setUser(loggedInUser);
      setToken(authToken);
    } catch (error) {
      const errorMessage = handleApiError(error);
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Register function
  const register = async (data) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await authAPI.register(data);
      // Backend returns { success: true, token: ..., user: ... }
      const { user: registeredUser, token: authToken } = response;

      // Save to localStorage
      tokenUtils.setToken(authToken);
      tokenUtils.setUser(registeredUser);

      setUser(registeredUser);
      setToken(authToken);
    } catch (error) {
      const errorMessage = handleApiError(error);
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Logout function
  const logout = () => {
    tokenUtils.clearAuth();
    setUser(null);
    setToken(null);
    setError(null);
  };

  // Update profile function
  const updateProfile = async (data) => {
    try {
      setError(null);

      const response = await authAPI.updateProfile(data);
      const updatedUser = response.data.user;

      // Update localStorage
      tokenUtils.setUser(updatedUser);
      setUser(updatedUser);
    } catch (error) {
      const errorMessage = handleApiError(error);
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  // Context value
  const contextValue = {
    user,
    token,
    isLoading,
    error,
    login,
    register,
    logout,
    updateProfile,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// HOC for protected routes
export const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!user) {
    // Redirect to login
    window.location.href = '/login';
    return null;
  }

  if (adminOnly && user.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return children;
};

export default AuthContext;
