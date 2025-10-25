/**
 * Suggested Meals Page Component for MoodMeal Application
 * Displays meal suggestions based on user's mood input
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { moodAPI, mealAPI } from '../services/api';

const SuggestedMeals = () => {
  const { moodId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [mood, setMood] = useState(null);
  const [meals, setMeals] = useState([]);
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [rating, setRating] = useState(0);
  const [showRating, setShowRating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Get mood from URL query parameter and normalize
  const moodType = searchParams.get('mood');
  const normalizedMoodType = moodType ? moodType.toString().toLowerCase().trim() : null;

  useEffect(() => {
    if (normalizedMoodType) {
      fetchMealSuggestions();
    } else if (moodId) {
      fetchMoodData();
    } else {
      setError('No mood data found');
      setLoading(false);
    }
  }, [moodType, moodId]);

  const fetchMealSuggestions = async () => {
    try {
      setLoading(true);
      // Create a mock mood object for display purposes
      setMood({
        moodType: normalizedMoodType,
        intensity: 7, // Default intensity
        timeOfDay: 'current',
        description: `Feeling ${moodType} today!`
      });

      // Fetch meal suggestions based on mood
      const data = await mealAPI.getMealSuggestions(normalizedMoodType);
      // mealAPI / server may return different shapes depending on endpoint/version:
      // - { meals: [...] }
      // - { data: { meals: [...] } }
      // - { data: { suggestions: [...] } }
      // - { suggestions: [...] }
      // - plain array
      const mealsList =
        data.meals ||
        data.suggestions ||
        data.data?.meals ||
        data.data?.suggestions ||
        (Array.isArray(data) ? data : null);
      if (Array.isArray(mealsList) && mealsList.length > 0) {
        setMeals(mealsList);
      } else {
        setError('No meal suggestions found for this mood');
      }
    } catch (error) {
      console.error('Error fetching meal suggestions:', error);
      setError('Failed to load meal suggestions');
    } finally {
      setLoading(false);
    }
  };

  const fetchMoodData = async () => {
    try {
      const response = await moodAPI.getMoods({ page: 1, limit: 1 });
      if (response.data.moods.length > 0) {
        const latestMood = response.data.moods[0];
        setMood(latestMood);
        
        // If mood already has a chosen meal, show rating option
        if (latestMood.chosenMeal) {
          setSelectedMeal(latestMood.chosenMeal);
          setShowRating(true);
        }
      } else {
        setError('Mood not found');
      }
    } catch (error) {
      setError('Failed to load mood data');
      console.error('Error fetching mood:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMealSelect = async (meal) => {
    try {
      if (moodId) {
        await moodAPI.chooseMeal(moodId, meal._id);
        setSelectedMeal(meal);
        setShowRating(true);
        
        // Refresh mood data to get updated information
        fetchMoodData();
      }
    } catch (error) {
      console.error('Error selecting meal:', error);
      setError('Failed to select meal. Please try again.');
    }
  };

  const handleRating = async (ratingValue) => {
    try {
      setRating(ratingValue);
      if (moodId) {
        await moodAPI.rateMood(moodId, ratingValue);
        alert('Thank you for your rating! This helps us improve future suggestions.');
      }
    } catch (error) {
      console.error('Error rating meal:', error);
      setError('Failed to submit rating. Please try again.');
    }
  };

  const addToFavorites = async (mealId) => {
    try {
      await mealAPI.addToFavorites(mealId);
      alert('Added to favorites!');
    } catch (error) {
      console.error('Error adding to favorites:', error);
      alert('Failed to add to favorites');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your perfect meal suggestions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 text-xl mb-4">{error}</div>
        <button
          onClick={() => navigate('/mood-input')}
          className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!mood) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-600 text-xl mb-4">No mood data available</div>
        <button
          onClick={() => navigate('/mood-input')}
          className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg"
        >
          Track Your Mood
        </button>
      </div>
    );
  }

  const getMoodEmoji = (moodType) => {
    const emojiMap = {
      happy: '😊', sad: '😢', stressed: '😰', energetic: '⚡',
      tired: '😴', anxious: '😟', calm: '😌', excited: '🤩',
      bored: '😑', romantic: '💕', comfort: '🤗', adventurous: '🌟'
    };
    return emojiMap[moodType] || '😊';
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Mood Summary */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 rounded-lg mb-8">
        <div className="flex items-center space-x-4">
          <div className="text-4xl">{getMoodEmoji(mood.moodType)}</div>
          <div>
            <h1 className="text-2xl font-bold capitalize">
              You're feeling {mood.moodType}
            </h1>
            <p className="text-purple-100">
              Intensity: {mood.intensity}/10 • {mood.timeOfDay} • 
              {mood.weather && ` ${mood.weather} weather`}
              {mood.socialContext && ` • ${mood.socialContext}`}
            </p>
            {mood.description && (
              <p className="text-purple-100 mt-2 italic">"{mood.description}"</p>
            )}
          </div>
        </div>
      </div>

      {/* Selected Meal */}
      {selectedMeal && (
        <div className="bg-green-50 border border-green-200 p-6 rounded-lg mb-8">
          <h2 className="text-xl font-bold text-green-800 mb-3">Your Selected Meal</h2>
          <div className="flex items-center space-x-4">
            <img 
              src={selectedMeal.imageURL} 
              alt={selectedMeal.name}
              className="w-16 h-16 object-cover rounded-lg"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/64x64?text=Meal';
              }}
            />
            <div>
              <h3 className="font-semibold text-green-800">{selectedMeal.name}</h3>
              <p className="text-green-600 text-sm">{selectedMeal.description}</p>
            </div>
          </div>
        </div>
      )}

      {/* Rating Section */}
      {showRating && selectedMeal && (
        <div className="bg-yellow-50 border border-yellow-200 p-6 rounded-lg mb-8">
          <h2 className="text-xl font-bold text-yellow-800 mb-4">How was your meal experience?</h2>
          <div className="flex space-x-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => handleRating(star)}
                className={`text-3xl transition-colors ${
                  star <= rating ? 'text-yellow-500' : 'text-gray-300 hover:text-yellow-400'
                }`}
              >
                ⭐
              </button>
            ))}
          </div>
          <p className="text-yellow-700 text-sm mt-2">
            Your rating helps us improve future suggestions!
          </p>
        </div>
      )}

      {/* Meal Suggestions */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Perfect Meals for Your {mood.moodType} Mood
        </h2>
        
        {meals && meals.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {meals.map((meal) => (
              <div key={meal._id} className="bg-white rounded-lg shadow-md meal-card overflow-hidden">
                <img 
                  src={meal.imageURL} 
                  alt={meal.name}
                  className="w-full h-48 object-cover"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/400x300?text=Meal+Image';
                  }}
                />
                <div className="p-6">
                  <h3 className="text-xl font-semibold mb-2">{meal.name}</h3>
                  <p className="text-gray-600 mb-4 line-clamp-3">{meal.description}</p>
                  
                  {/* Meal Info */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Category:</span>
                      <span className="capitalize">{meal.category}</span>
                    </div>
                    {meal.cookingTime && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Cooking Time:</span>
                        <span>{meal.cookingTime} min</span>
                      </div>
                    )}
                  </div>

                  {/* Ingredients */}
                  {meal.ingredients && meal.ingredients.length > 0 && (
                    <div className="mb-4">
                      <span className="text-gray-500 text-sm">Ingredients: </span>
                      <span className="text-sm">{meal.ingredients.slice(0, 3).join(', ')}</span>
                      {meal.ingredients.length > 3 && <span className="text-gray-400">...</span>}
                    </div>
                  )}

                  {/* Mood Tag */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded capitalize">
                      Perfect for {meal.mood} mood
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-2">
                    {selectedMeal?._id !== meal._id && (
                      <button
                        onClick={() => handleMealSelect(meal)}
                        className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg transition-colors"
                      >
                        Choose This Meal
                      </button>
                    )}
                    {selectedMeal?._id === meal._id && (
                      <button
                        disabled
                        className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg"
                      >
                        ✓ Selected
                      </button>
                    )}
                    <button
                      onClick={() => addToFavorites(meal._id)}
                      className="bg-gray-200 hover:bg-gray-300 text-gray-700 py-2 px-3 rounded-lg transition-colors"
                      title="Add to favorites"
                    >
                      ❤️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-600 text-lg mb-4">No meal suggestions available</div>
            <button
              onClick={() => navigate('/mood-input')}
              className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg"
            >
              Try Different Mood
            </button>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="text-center space-x-4">
        <button
          onClick={() => navigate('/mood-input')}
          className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg"
        >
          Track Another Mood
        </button>
        <button
          onClick={() => navigate('/meal-history')}
          className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg"
        >
          View History
        </button>
      </div>
    </div>
  );
};

export default SuggestedMeals;
