/**
 * Admin Dashboard Page Component for MoodMeal Application
 * Admin-only interface for managing users, meals, and viewing analytics
 */

import React, { useState, useEffect } from 'react';
import { mealAPI } from '../services/api';

const AdminDashboard = () => {
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchMeals();
  }, []);

  const fetchMeals = async () => {
    try {
      const response = await mealAPI.getMeals({ limit: 50 });
      setMeals(response.data.meals);
    } catch (error) {
      setError('Failed to load meals');
      console.error('Error fetching meals:', error);
    } finally {
      setLoading(false);
    }
  };

  const TabButton = ({ id, label, isActive, onClick }) => (
    <button
      onClick={() => onClick(id)}
      className={`px-4 py-2 font-medium rounded-lg transition-colors ${
        isActive
          ? 'bg-purple-600 text-white'
          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
      }`}
    >
      {label}
    </button>
  );

  const OverviewTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <span className="text-2xl">👥</span>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">1,234</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <span className="text-2xl">🍽️</span>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Meals</p>
              <p className="text-2xl font-bold text-gray-900">{meals.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <span className="text-2xl">😊</span>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Mood Entries</p>
              <p className="text-2xl font-bold text-gray-900">5,678</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <span className="text-2xl">⭐</span>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Avg Rating</p>
              <p className="text-2xl font-bold text-gray-900">4.2</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {[
            { user: 'john_doe', action: 'rated a meal', meal: 'Chicken Soup', rating: 5 },
            { user: 'jane_smith', action: 'added mood', mood: 'happy', time: '2 hours ago' },
            { user: 'mike_wilson', action: 'chose meal', meal: 'Caesar Salad', time: '3 hours ago' },
          ].map((activity, index) => (
            <div key={index} className="flex items-center justify-between py-2 border-b last:border-b-0">
              <div>
                <span className="font-medium">{activity.user}</span>
                <span className="text-gray-600 ml-2">{activity.action}</span>
                {activity.meal && (
                  <span className="text-purple-600 ml-1">{activity.meal}</span>
                )}
                {activity.mood && (
                  <span className="text-purple-600 ml-1">{activity.mood}</span>
                )}
              </div>
              <div className="text-sm text-gray-500">
                {activity.rating && (
                  <span className="text-yellow-500">{'⭐'.repeat(activity.rating)}</span>
                )}
                {activity.time && <span>{activity.time}</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const MealsTab = () => (
    <div className="bg-white rounded-lg shadow-md">
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Meal Management</h3>
          <button className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg">
            Add New Meal
          </button>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Meal
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Category
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rating
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Orders
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {meals.slice(0, 10).map((meal) => (
              <tr key={meal._id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <img 
                      src={meal.imageURL} 
                      alt={meal.name}
                      className="w-10 h-10 object-cover rounded-lg mr-3"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/40x40?text=Meal';
                      }}
                    />
                    <div>
                      <div className="text-sm font-medium text-gray-900">{meal.name}</div>
                      <div className="text-sm text-gray-500">{meal.cuisine}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded capitalize">
                    {meal.category}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <span className="text-yellow-500 mr-1">⭐</span>
                    <span className="text-sm">{meal.averageRating.toFixed(1)}</span>
                    <span className="text-xs text-gray-500 ml-1">({meal.totalRatings})</span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {meal.timesOrdered}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    meal.isActive 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {meal.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button className="text-purple-600 hover:text-purple-900 mr-3">
                    Edit
                  </button>
                  <button className="text-red-600 hover:text-red-900">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const UsersTab = () => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold mb-4">User Management</h3>
      <div className="text-center py-8">
        <p className="text-gray-600">User management interface would be implemented here</p>
        <p className="text-sm text-gray-500 mt-2">Features: View users, manage accounts, view user analytics</p>
      </div>
    </div>
  );

  const AnalyticsTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold mb-4">Popular Mood-Meal Combinations</h3>
        <div className="space-y-3">
          {[
            { mood: 'Happy', meal: 'Rainbow Buddha Bowl', combinations: 45 },
            { mood: 'Stressed', meal: 'Chicken Noodle Soup', combinations: 38 },
            { mood: 'Energetic', meal: 'Açaí Power Bowl', combinations: 32 },
            { mood: 'Comfort', meal: 'Mac and Cheese', combinations: 29 },
          ].map((combo, index) => (
            <div key={index} className="flex items-center justify-between py-2 border-b last:border-b-0">
              <div>
                <span className="font-medium">{combo.mood}</span>
                <span className="text-gray-600 mx-2">→</span>
                <span className="text-purple-600">{combo.meal}</span>
              </div>
              <span className="bg-gray-100 text-gray-800 text-sm px-2 py-1 rounded">
                {combo.combinations} times
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold mb-4">Mood Distribution</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { mood: 'Happy', count: 234, emoji: '😊' },
            { mood: 'Stressed', count: 189, emoji: '😰' },
            { mood: 'Tired', count: 156, emoji: '😴' },
            { mood: 'Calm', count: 143, emoji: '😌' },
          ].map((mood, index) => (
            <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-3xl mb-2">{mood.emoji}</div>
              <div className="font-medium">{mood.mood}</div>
              <div className="text-2xl font-bold text-purple-600">{mood.count}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">Manage your MoodMeal application</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex space-x-4 mb-8">
        <TabButton
          id="overview"
          label="Overview"
          isActive={activeTab === 'overview'}
          onClick={setActiveTab}
        />
        <TabButton
          id="meals"
          label="Meals"
          isActive={activeTab === 'meals'}
          onClick={setActiveTab}
        />
        <TabButton
          id="users"
          label="Users"
          isActive={activeTab === 'users'}
          onClick={setActiveTab}
        />
        <TabButton
          id="analytics"
          label="Analytics"
          isActive={activeTab === 'analytics'}
          onClick={setActiveTab}
        />
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'overview' && <OverviewTab />}
        {activeTab === 'meals' && <MealsTab />}
        {activeTab === 'users' && <UsersTab />}
        {activeTab === 'analytics' && <AnalyticsTab />}
      </div>
    </div>
  );
};

export default AdminDashboard;
