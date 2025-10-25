/**
 * Simplified Server for Quick Testing
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Mock data
const mockUsers = [
  { id: 1, email: 'admin@moodmeal.com', password: 'admin123', role: 'admin', name: 'Admin User' },
  { id: 2, email: 'user@moodmeal.com', password: 'user123', role: 'user', name: 'Demo User' }
];

const mockMeals = [
  { 
    _id: '1', 
    name: 'Grilled Chicken Salad', 
    category: 'healthy', 
    mood: 'happy', 
    description: 'Light and nutritious salad perfect for good moods',
    imageURL: 'https://via.placeholder.com/300x200?text=Chicken+Salad',
    cookingTime: 20,
    ingredients: ['chicken breast', 'mixed greens', 'tomatoes']
  },
  { 
    _id: '2', 
    name: 'Chocolate Ice Cream', 
    category: 'comfort', 
    mood: 'sad', 
    description: 'Comfort food for tough days',
    imageURL: 'https://via.placeholder.com/300x200?text=Ice+Cream',
    cookingTime: 0,
    ingredients: ['chocolate ice cream', 'toppings']
  },
  { 
    _id: '3', 
    name: 'Energy Smoothie', 
    category: 'energizing', 
    mood: 'tired', 
    description: 'Boost your energy with this nutrient-packed smoothie',
    imageURL: 'https://via.placeholder.com/300x200?text=Smoothie',
    cookingTime: 5,
    ingredients: ['banana', 'spinach', 'protein powder']
  },
  { 
    _id: '4', 
    name: 'Spicy Thai Curry', 
    category: 'spicy', 
    mood: 'stressed', 
    description: 'Let the spices help you release stress',
    imageURL: 'https://via.placeholder.com/300x200?text=Thai+Curry',
    cookingTime: 30,
    ingredients: ['coconut milk', 'curry paste', 'vegetables']
  },
  { 
    _id: '5', 
    name: 'Fresh Fruit Bowl', 
    category: 'light', 
    mood: 'energetic', 
    description: 'Light and refreshing for your energetic mood',
    imageURL: 'https://via.placeholder.com/300x200?text=Fruit+Bowl',
    cookingTime: 5,
    ingredients: ['mixed fruits', 'yogurt', 'honey']
  },
  { 
    _id: '6', 
    name: 'Chamomile Tea & Cookies', 
    category: 'calming', 
    mood: 'anxious', 
    description: 'Soothing combination to calm your nerves',
    imageURL: 'https://via.placeholder.com/300x200?text=Tea+Cookies',
    cookingTime: 10,
    ingredients: ['chamomile tea', 'oatmeal cookies']
  }
];

let mockMoods = [];

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'MoodMeal Server is running!' });
});

// Auth routes
app.post('/api/users/login', (req, res) => {
  const { email, password } = req.body;
  const user = mockUsers.find(u => u.email === email && u.password === password);
  
  if (user) {
    res.json({
      success: true,
      token: 'mock-token-' + user.id,
      user: { id: user.id, email: user.email, name: user.name, role: user.role }
    });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

app.post('/api/users/register', (req, res) => {
  const { name, email, password } = req.body;
  const newUser = {
    id: mockUsers.length + 1,
    name,
    email,
    password,
    role: 'user'
  };
  mockUsers.push(newUser);
  
  res.json({
    success: true,
    token: 'mock-token-' + newUser.id,
    user: { id: newUser.id, email: newUser.email, name: newUser.name, role: newUser.role }
  });
});

// Meals routes
app.get('/api/meals', (req, res) => {
  res.json({ success: true, data: mockMeals });
});

app.get('/api/meals/suggestions', (req, res) => {
  const { mood } = req.query;
  const suggestions = mood ? mockMeals.filter(m => m.mood === mood) : mockMeals.slice(0, 3);
  res.json({ success: true, meals: suggestions });
});

app.get('/api/meals/suggestions/:moodType', (req, res) => {
  const { moodType } = req.params;
  const suggestions = mockMeals.filter(m => m.mood === moodType);
  if (suggestions.length === 0) {
    // Return some default suggestions if no exact mood match
    res.json({ success: true, meals: mockMeals.slice(0, 2) });
  } else {
    res.json({ success: true, meals: suggestions });
  }
});

// Moods routes
app.get('/api/moods', (req, res) => {
  res.json({ success: true, data: mockMoods });
});

app.post('/api/moods', (req, res) => {
  const newMood = {
    id: mockMoods.length + 1,
    ...req.body,
    date: new Date()
  };
  mockMoods.push(newMood);
  res.json({ success: true, data: newMood });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 MoodMeal Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 Health check: http://localhost:${PORT}/api/health`);
  console.log(`💡 Demo credentials: admin@moodmeal.com / admin123`);
});
