/**
 * Meal History Page Component for MoodMeal Application
 * Displays user's mood and meal history with filtering options
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { moodAPI } from '../services/api';

const MealHistory = () => {
  const [moods, setMoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    moodType: '',
    timeOfDay: '',
    page: 1
  });
  const [pagination, setPagination] = useState(null);

  useEffect(() => {
    fetchMoodHistory();
  }, [filters]);

  const fetchMoodHistory = async () => {
    try {
      setLoading(true);
      const response = await moodAPI.getMoods({
        ...filters,
        limit: 10
      });
      
      setMoods(response.data.moods);
      setPagination(response.data.pagination);
    } catch (error) {
      setError('Failed to load mood history');
      console.error('Error fetching mood history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
      page: 1 // Reset page when filters change
    });
  };

  const handlePageChange = (newPage) => {
    setFilters({
      ...filters,
      page: newPage
    });
  };

  const getMoodEmoji = (moodType) => {
    const emojiMap = {
      happy: '😊', sad: '😢', stressed: '😰', energetic: '⚡',
      tired: '😴', anxious: '😟', calm: '😌', excited: '🤩',
      bored: '😑', romantic: '💕', comfort: '🤗', adventurous: '🌟'
    };
    return emojiMap[moodType] || '😊';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getRatingStars = (rating) => {
    if (!rating) return 'Not rated';
    return '⭐'.repeat(rating) + '☆'.repeat(5 - rating);
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Your Mood & Meal History</h1>
          <p className="text-gray-600 mt-2">Track your mood patterns and meal preferences over time</p>
        </div>
        <Link
          to="/mood-input"
          className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg transition-colors"
        >
          Track New Mood
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-lg font-semibold mb-4">Filter History</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mood Type
            </label>
            <select
              name="moodType"
              value={filters.moodType}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="">All Moods</option>
              <option value="happy">😊 Happy</option>
              <option value="sad">😢 Sad</option>
              <option value="stressed">😰 Stressed</option>
              <option value="energetic">⚡ Energetic</option>
              <option value="tired">😴 Tired</option>
              <option value="anxious">😟 Anxious</option>
              <option value="calm">😌 Calm</option>
              <option value="excited">🤩 Excited</option>
              <option value="bored">😑 Bored</option>
              <option value="romantic">💕 Romantic</option>
              <option value="comfort">🤗 Need Comfort</option>
              <option value="adventurous">🌟 Adventurous</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Meal Time
            </label>
            <select
              name="timeOfDay"
              value={filters.timeOfDay}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="">All Times</option>
              <option value="breakfast">🍳 Breakfast</option>
              <option value="lunch">🥗 Lunch</option>
              <option value="dinner">🍽️ Dinner</option>
              <option value="snack">🍿 Snack</option>
            </select>
          </div>
        </div>
      </div>

      {/* History List */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your history...</p>
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <div className="text-red-600 text-xl mb-4">{error}</div>
          <button
            onClick={fetchMoodHistory}
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg"
          >
            Try Again
          </button>
        </div>
      ) : moods.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-600 text-xl mb-4">No mood history found</div>
          <p className="text-gray-500 mb-6">Start tracking your moods to see your history here!</p>
          <Link
            to="/mood-input"
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg"
          >
            Track Your First Mood
          </Link>
        </div>
      ) : (
        <>
          {/* History Cards */}
          <div className="space-y-6">
            {moods.map((mood) => (
              <div key={mood._id} className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-start justify-between">
                  {/* Mood Info */}
                  <div className="flex items-start space-x-4">
                    <div className="text-4xl">{getMoodEmoji(mood.moodType)}</div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-2">
                        <h3 className="text-lg font-semibold capitalize text-gray-900">
                          {mood.moodType}
                        </h3>
                        <span className="bg-purple-100 text-purple-800 text-sm px-2 py-1 rounded">
                          Intensity: {mood.intensity}/10
                        </span>
                        <span className="bg-blue-100 text-blue-800 text-sm px-2 py-1 rounded capitalize">
                          {mood.timeOfDay}
                        </span>
                      </div>
                      
                      <p className="text-gray-600 text-sm mb-2">
                        {formatDate(mood.createdAt)}
                      </p>
                      
                      {mood.description && (
                        <p className="text-gray-700 italic mb-3">"{mood.description}"</p>
                      )}

                      {/* Context Info */}
                      <div className="flex flex-wrap gap-2 mb-3 text-sm">
                        {mood.weather && (
                          <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded">
                            Weather: {mood.weather}
                          </span>
                        )}
                        {mood.socialContext && (
                          <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded">
                            Context: {mood.socialContext}
                          </span>
                        )}
                      </div>

                      {/* Chosen Meal */}
                      {mood.chosenMeal ? (
                        <div className="bg-green-50 border border-green-200 p-3 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <img 
                              src={mood.chosenMeal.imageURL} 
                              alt={mood.chosenMeal.name}
                              className="w-12 h-12 object-cover rounded-lg"
                              onError={(e) => {
                                e.target.src = 'https://via.placeholder.com/48x48?text=Meal';
                              }}
                            />
                            <div>
                              <p className="font-medium text-green-800">
                                Chosen: {mood.chosenMeal.name}
                              </p>
                              {mood.satisfactionRating && (
                                <p className="text-green-600 text-sm">
                                  Rating: {getRatingStars(mood.satisfactionRating)}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
                          <p className="text-yellow-800 text-sm">
                            No meal was chosen for this mood entry
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Suggested Meals Count */}
                  <div className="text-right">
                    <p className="text-sm text-gray-500">
                      {mood.suggestedMeals?.length || 0} meals suggested
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination && pagination.pages > 1 && (
            <div className="flex justify-center space-x-2 mt-8">
              <button
                onClick={() => handlePageChange(filters.page - 1)}
                disabled={filters.page === 1}
                className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Previous
              </button>
              
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`px-4 py-2 border rounded-lg ${
                    page === filters.page
                      ? 'bg-purple-600 text-white border-purple-600'
                      : 'border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              ))}
              
              <button
                onClick={() => handlePageChange(filters.page + 1)}
                disabled={filters.page === pagination.pages}
                className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          )}

          {/* Stats Summary */}
          {pagination && (
            <div className="mt-8 text-center text-gray-600">
              <p>
                Showing {moods.length} of {pagination.total} mood entries
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MealHistory;
