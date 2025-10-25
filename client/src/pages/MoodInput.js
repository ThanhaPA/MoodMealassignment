/**
 * Mood Input Page Component for MoodMeal Application
 * Allows users to input their current mood and get meal suggestions
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { moodAPI } from '../services/api';

const MoodInput = () => {
  const [moodTypes, setMoodTypes] = useState([]);
  const [formData, setFormData] = useState({
    moodType: '',
    intensity: 5,
    timeOfDay: '',
    description: '',
    weather: '',
    socialContext: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMoods, setLoadingMoods] = useState(true);
  
  const navigate = useNavigate();

  // Default mood types in case API fails
  const defaultMoodTypes = [
    { value: 'happy', label: 'Happy', emoji: '😊', color: '#FFD700', description: 'Feeling joyful and content' },
    { value: 'sad', label: 'Sad', emoji: '😢', color: '#6495ED', description: 'Feeling down or melancholy' },
    { value: 'stressed', label: 'Stressed', emoji: '😰', color: '#FF6347', description: 'Feeling overwhelmed or tense' },
    { value: 'energetic', label: 'Energetic', emoji: '⚡', color: '#32CD32', description: 'Feeling full of energy' },
    { value: 'tired', label: 'Tired', emoji: '😴', color: '#9370DB', description: 'Feeling exhausted' },
    { value: 'calm', label: 'Calm', emoji: '😌', color: '#20B2AA', description: 'Feeling peaceful and relaxed' },
    { value: 'excited', label: 'Excited', emoji: '🤩', color: '#FF1493', description: 'Feeling enthusiastic' },
    { value: 'anxious', label: 'Anxious', emoji: '😟', color: '#FF4500', description: 'Feeling worried or nervous' },
    { value: 'bored', label: 'Bored', emoji: '😑', color: '#808080', description: 'Feeling unstimulated' },
    { value: 'romantic', label: 'Romantic', emoji: '💕', color: '#FF69B4', description: 'Feeling loving' },
    { value: 'comfort', label: 'Need Comfort', emoji: '🤗', color: '#DEB887', description: 'Seeking warmth and consolation' },
    { value: 'adventurous', label: 'Adventurous', emoji: '🌟', color: '#FF8C00', description: 'Ready to try new things' }
  ];

  useEffect(() => {
    const fetchMoodTypes = async () => {
      try {
        // Use default mood types since backend doesn't have this endpoint yet
        setMoodTypes(defaultMoodTypes);
      } catch (error) {
        console.error('Error fetching mood types:', error);
        setMoodTypes(defaultMoodTypes);
      } finally {
        setLoadingMoods(false);
      }
    };

    fetchMoodTypes();

    // Set default time of day based on current time
    const now = new Date();
    const hour = now.getHours();
    let timeOfDay = 'lunch';
    
    if (hour < 11) timeOfDay = 'breakfast';
    else if (hour < 16) timeOfDay = 'lunch';
    else if (hour < 21) timeOfDay = 'dinner';
    else timeOfDay = 'snack';

    setFormData(prev => ({ ...prev, timeOfDay }));
  }, []);

  const handleMoodSelect = (moodType) => {
    setFormData({ ...formData, moodType });
    setError('');
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.moodType) {
      setError('Please select your current mood');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await moodAPI.createMood(formData);
      // Backend returns { success: true, data: mood }
      const moodId = response.success ? response.data.id : 'default';
      navigate(`/suggested-meals?mood=${formData.moodType}`);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to process mood. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (loadingMoods) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading mood options...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          How are you feeling today?
        </h1>
        <p className="text-lg text-gray-600">
          Tell us about your current mood and we'll suggest the perfect meal for you
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Mood Selection */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Select Your Mood</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {moodTypes.map((mood) => (
              <button
                key={mood.value}
                type="button"
                onClick={() => handleMoodSelect(mood.value)}
                className={`mood-button p-4 rounded-lg border-2 transition-all ${
                  formData.moodType === mood.value
                    ? 'border-purple-500 bg-purple-50 shadow-lg'
                    : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                }`}
              >
                <div className="text-3xl mb-2">{mood.emoji}</div>
                <div className="font-semibold text-gray-800">{mood.label}</div>
                <div className="text-xs text-gray-600 mt-1">{mood.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Intensity Slider */}
        <div>
          <label className="block text-xl font-semibold text-gray-900 mb-4">
            Mood Intensity: {formData.intensity}/10
          </label>
          <input
            type="range"
            name="intensity"
            min="1"
            max="10"
            value={formData.intensity}
            onChange={handleChange}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
          />
          <div className="flex justify-between text-sm text-gray-600 mt-2">
            <span>Mild</span>
            <span>Moderate</span>
            <span>Intense</span>
          </div>
        </div>

        {/* Time of Day */}
        <div>
          <label className="block text-xl font-semibold text-gray-900 mb-4">
            What meal are you looking for?
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { value: 'breakfast', label: 'Breakfast', emoji: '🍳' },
              { value: 'lunch', label: 'Lunch', emoji: '🥗' },
              { value: 'dinner', label: 'Dinner', emoji: '🍽️' },
              { value: 'snack', label: 'Snack', emoji: '🍿' }
            ].map((time) => (
              <button
                key={time.value}
                type="button"
                onClick={() => setFormData({ ...formData, timeOfDay: time.value })}
                className={`p-4 rounded-lg border-2 transition-all ${
                  formData.timeOfDay === time.value
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="text-2xl mb-2">{time.emoji}</div>
                <div className="font-semibold">{time.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Optional Context */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Weather Context */}
          <div>
            <label className="block text-lg font-medium text-gray-900 mb-3">
              Current Weather (Optional)
            </label>
            <select
              name="weather"
              value={formData.weather}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="">Select weather...</option>
              <option value="sunny">☀️ Sunny</option>
              <option value="rainy">🌧️ Rainy</option>
              <option value="cloudy">☁️ Cloudy</option>
              <option value="snowy">❄️ Snowy</option>
              <option value="hot">🔥 Hot</option>
              <option value="cold">🧊 Cold</option>
            </select>
          </div>

          {/* Social Context */}
          <div>
            <label className="block text-lg font-medium text-gray-900 mb-3">
              Dining Context (Optional)
            </label>
            <select
              name="socialContext"
              value={formData.socialContext}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="">Select context...</option>
              <option value="alone">🏠 Eating alone</option>
              <option value="family">👨‍👩‍👧‍👦 With family</option>
              <option value="friends">👫 With friends</option>
              <option value="date">💕 Date night</option>
              <option value="work">💼 Work meal</option>
            </select>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-lg font-medium text-gray-900 mb-3">
            Additional Notes (Optional)
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="3"
            placeholder="Tell us more about how you're feeling or what you're craving..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-purple-500 focus:border-purple-500 resize-none"
          />
        </div>

        {/* Submit Button */}
        <div className="text-center">
          <button
            type="submit"
            disabled={isLoading || !formData.moodType}
            className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Finding perfect meals...
              </div>
            ) : (
              'Get Meal Suggestions'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default MoodInput;
