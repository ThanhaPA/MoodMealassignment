/**
 * Home Page Component for MoodMeal Application
 * Landing page with app introduction and features
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { mealAPI } from '../services/api';

const Home = () => {
  const { user } = useAuth();
  const [popularMeals, setPopularMeals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPopularMeals = async () => {
      try {
        const response = await mealAPI.getPopularMeals(6);
        setPopularMeals(response.data.meals);
      } catch (error) {
        console.error('Error fetching popular meals:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPopularMeals();
  }, []);

  const features = [
    {
      icon: '😊',
      title: 'Mood Tracking',
      description: 'Track your current mood and get personalized meal suggestions based on how you feel.'
    },
    {
      icon: '🍽️',
      title: 'Smart Suggestions',
      description: 'Our algorithm suggests meals that match your mood, time of day, and dietary preferences.'
    },
    {
      icon: '📊',
      title: 'History & Analytics',
      description: 'View your mood and meal history with detailed analytics to understand your patterns.'
    },
    {
      icon: '⭐',
      title: 'Rate & Review',
      description: 'Rate your meal experiences to help improve future suggestions for you and others.'
    }
  ];

  const moodTypes = [
    { emoji: '😊', name: 'Happy', color: 'bg-yellow-100 text-yellow-800' },
    { emoji: '😢', name: 'Sad', color: 'bg-blue-100 text-blue-800' },
    { emoji: '😰', name: 'Stressed', color: 'bg-red-100 text-red-800' },
    { emoji: '⚡', name: 'Energetic', color: 'bg-green-100 text-green-800' },
    { emoji: '😴', name: 'Tired', color: 'bg-purple-100 text-purple-800' },
    { emoji: '😌', name: 'Calm', color: 'bg-teal-100 text-teal-800' }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="gradient-bg text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-6">
            Welcome to MoodMeal
          </h1>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Discover the perfect meal for your mood! Track how you feel and get personalized meal suggestions 
            that match your current state of mind.
          </p>
          {user ? (
            <div className="space-x-4">
              <Link 
                to="/mood-input" 
                className="bg-white text-purple-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors inline-block"
              >
                Track Your Mood
              </Link>
              <Link 
                to="/meal-history" 
                className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-purple-600 transition-colors inline-block"
              >
                View History
              </Link>
            </div>
          ) : (
            <div className="space-x-4">
              <Link 
                to="/register" 
                className="bg-white text-purple-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors inline-block"
              >
                Get Started
              </Link>
              <Link 
                to="/login" 
                className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-purple-600 transition-colors inline-block"
              >
                Login
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            How MoodMeal Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">1️⃣</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Select Your Mood</h3>
              <p className="text-gray-600">Choose how you're feeling right now from our mood options.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">2️⃣</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Get Suggestions</h3>
              <p className="text-gray-600">Receive personalized meal recommendations based on your mood.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">3️⃣</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Enjoy & Rate</h3>
              <p className="text-gray-600">Try the meal and rate your experience to improve future suggestions.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Mood Types */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            Supported Moods
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {moodTypes.map((mood, index) => (
              <div key={index} className={`${mood.color} rounded-lg p-4 text-center`}>
                <div className="text-3xl mb-2">{mood.emoji}</div>
                <div className="font-semibold">{mood.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            Features
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center card-hover bg-gray-50 p-6 rounded-lg">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold mb-3 text-gray-800">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Meals */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            Popular Meals
          </h2>
          {loading ? (
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading popular meals...</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {popularMeals.map((meal) => (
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
                    <p className="text-gray-600 mb-4 line-clamp-2">{meal.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <span className="text-yellow-500">⭐</span>
                        <span className="ml-1 text-sm text-gray-600">
                          {meal.averageRating.toFixed(1)} ({meal.totalRatings})
                        </span>
                      </div>
                      <div className="flex space-x-1">
                        {meal.moodTags.slice(0, 2).map((mood, index) => (
                          <span key={index} className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded">
                            {mood}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-purple-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Find Your Perfect Meal?
          </h2>
          <p className="text-xl mb-8">
            Join thousands of users who have discovered the joy of mood-based meal suggestions.
          </p>
          {!user && (
            <Link 
              to="/register" 
              className="bg-white text-purple-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors inline-block"
            >
              Sign Up Free
            </Link>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
