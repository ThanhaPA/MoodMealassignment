/**
 * Main App Component for MoodMeal Application
 * Sets up routing and provides authentication context
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Import pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import MoodInput from './pages/MoodInput';
import SuggestedMeals from './pages/SuggestedMeals';
import MealHistory from './pages/MealHistory';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';

// Import components
import Navbar from './components/Navbar';
import { ProtectedRoute } from './context/AuthContext';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <main className="container mx-auto px-4 py-8">
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              {/* Protected routes */}
              <Route 
                path="/mood-input" 
                element={
                  <ProtectedRoute>
                    <MoodInput />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/suggested-meals/:moodId?" 
                element={
                  <ProtectedRoute>
                    <SuggestedMeals />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/meal-history" 
                element={
                  <ProtectedRoute>
                    <MealHistory />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                } 
              />
              
              {/* Admin only routes */}
              <Route 
                path="/admin" 
                element={
                  <ProtectedRoute adminOnly={true}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } 
              />
              
              {/* Catch all route */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
