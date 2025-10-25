/**
 * Meal Routes for MoodMeal Application
 * Handles meal management, suggestions, and CRUD operations
 */

const express = require('express');
const Meal = require('../models/Meal');
const User = require('../models/User');
const { authenticateToken, requireAdmin, optionalAuth } = require('../middleware/auth');

const router = express.Router();

/**
 * @route   GET /api/meals
 * @desc    Get meals with filtering and pagination
 * @access  Public
 */
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      moodType = null,
      category = null,
      cuisine = null,
      dietary = null,
      search = null,
      sortBy = 'averageRating',
      sortOrder = 'desc'
    } = req.query;

    // Build query
    const query = { isActive: true };
    
    if (moodType) query.moodTags = moodType;
    if (category) query.category = category;
    if (cuisine) query.cuisine = cuisine;
    if (dietary) query.dietary = { $in: dietary.split(',') };
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Build sort
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Get meals with pagination
    const meals = await Meal.find(query)
      .populate('createdBy', 'username')
      .sort(sort)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Meal.countDocuments(query);

    res.json({
      status: 'success',
      data: {
        meals,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });

  } catch (error) {
    console.error('Meals fetch error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Could not fetch meals'
    });
  }
});

/**
 * @route   GET /api/meals/suggestions/:moodType
 * @desc    Get meal suggestions for a specific mood
 * @access  Public
 */
router.get('/suggestions/:moodType', async (req, res) => {
  try {
    const { moodType } = req.params;
    const { 
      category = null, 
      cuisine = null, 
      dietary = null, 
      limit = 6 
    } = req.query;

    const options = {
      limit: parseInt(limit),
      minRating: 3.0
    };

    if (category) options.category = category;
    if (cuisine) options.cuisine = cuisine;
    if (dietary) options.dietary = dietary.split(',');

    const suggestions = await Meal.findByMood(moodType, options);

    res.json({
      status: 'success',
      data: {
        moodType,
        suggestions,
        count: suggestions.length
      }
    });

  } catch (error) {
    console.error('Meal suggestions error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Could not fetch meal suggestions'
    });
  }
});

/**
 * @route   GET /api/meals/popular
 * @desc    Get popular meals
 * @access  Public
 */
router.get('/popular', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const popularMeals = await Meal.getPopular(parseInt(limit));

    res.json({
      status: 'success',
      data: {
        meals: popularMeals
      }
    });

  } catch (error) {
    console.error('Popular meals error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Could not fetch popular meals'
    });
  }
});

/**
 * @route   GET /api/meals/:id
 * @desc    Get specific meal details
 * @access  Public
 */
router.get('/:id', async (req, res) => {
  try {
    const meal = await Meal.findOne({
      _id: req.params.id,
      isActive: true
    }).populate('createdBy', 'username');

    if (!meal) {
      return res.status(404).json({
        status: 'error',
        message: 'Meal not found'
      });
    }

    res.json({
      status: 'success',
      data: {
        meal
      }
    });

  } catch (error) {
    console.error('Meal fetch error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Could not fetch meal details'
    });
  }
});

/**
 * @route   POST /api/meals
 * @desc    Create a new meal (Admin only)
 * @access  Private/Admin
 */
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      name,
      description,
      imageURL,
      moodTags,
      category,
      cuisine,
      dietary,
      prepTime,
      difficulty,
      ingredients,
      instructions,
      tags
    } = req.body;

    // Validation
    if (!name || !description || !imageURL || !moodTags || !category || !cuisine) {
      return res.status(400).json({
        status: 'error',
        message: 'Name, description, image URL, mood tags, category, and cuisine are required'
      });
    }

    const meal = new Meal({
      name,
      description,
      imageURL,
      moodTags,
      category,
      cuisine,
      dietary: dietary || [],
      prepTime,
      difficulty,
      ingredients: ingredients || [],
      instructions: instructions || [],
      tags: tags || [],
      createdBy: req.user._id
    });

    await meal.save();

    const populatedMeal = await Meal.findById(meal._id)
      .populate('createdBy', 'username');

    res.status(201).json({
      status: 'success',
      message: 'Meal created successfully',
      data: {
        meal: populatedMeal
      }
    });

  } catch (error) {
    console.error('Meal creation error:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        status: 'error',
        message: messages.join(', ')
      });
    }

    res.status(500).json({
      status: 'error',
      message: 'Failed to create meal'
    });
  }
});

/**
 * @route   PUT /api/meals/:id
 * @desc    Update meal (Admin only)
 * @access  Private/Admin
 */
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      name,
      description,
      imageURL,
      moodTags,
      category,
      cuisine,
      dietary,
      prepTime,
      difficulty,
      ingredients,
      instructions,
      tags,
      isActive
    } = req.body;

    const meal = await Meal.findByIdAndUpdate(
      req.params.id,
      {
        ...(name && { name }),
        ...(description && { description }),
        ...(imageURL && { imageURL }),
        ...(moodTags && { moodTags }),
        ...(category && { category }),
        ...(cuisine && { cuisine }),
        ...(dietary !== undefined && { dietary }),
        ...(prepTime && { prepTime }),
        ...(difficulty && { difficulty }),
        ...(ingredients && { ingredients }),
        ...(instructions && { instructions }),
        ...(tags && { tags }),
        ...(isActive !== undefined && { isActive })
      },
      { new: true, runValidators: true }
    ).populate('createdBy', 'username');

    if (!meal) {
      return res.status(404).json({
        status: 'error',
        message: 'Meal not found'
      });
    }

    res.json({
      status: 'success',
      message: 'Meal updated successfully',
      data: {
        meal
      }
    });

  } catch (error) {
    console.error('Meal update error:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        status: 'error',
        message: messages.join(', ')
      });
    }

    res.status(500).json({
      status: 'error',
      message: 'Failed to update meal'
    });
  }
});

/**
 * @route   DELETE /api/meals/:id
 * @desc    Delete meal (Admin only)
 * @access  Private/Admin
 */
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const meal = await Meal.findByIdAndDelete(req.params.id);

    if (!meal) {
      return res.status(404).json({
        status: 'error',
        message: 'Meal not found'
      });
    }

    // Remove from users' favorite meals
    await User.updateMany(
      { favoriteMeals: meal._id },
      { $pull: { favoriteMeals: meal._id } }
    );

    res.json({
      status: 'success',
      message: 'Meal deleted successfully'
    });

  } catch (error) {
    console.error('Meal deletion error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete meal'
    });
  }
});

/**
 * @route   POST /api/meals/:id/favorite
 * @desc    Add meal to user's favorites
 * @access  Private
 */
router.post('/:id/favorite', authenticateToken, async (req, res) => {
  try {
    const mealId = req.params.id;
    const userId = req.user._id;

    // Check if meal exists
    const meal = await Meal.findById(mealId);
    if (!meal) {
      return res.status(404).json({
        status: 'error',
        message: 'Meal not found'
      });
    }

    // Check if already in favorites
    const user = await User.findById(userId);
    if (user.favoriteMeals.includes(mealId)) {
      return res.status(400).json({
        status: 'error',
        message: 'Meal already in favorites'
      });
    }

    // Add to favorites
    await User.findByIdAndUpdate(userId, {
      $push: { favoriteMeals: mealId }
    });

    res.json({
      status: 'success',
      message: 'Meal added to favorites'
    });

  } catch (error) {
    console.error('Add favorite error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to add meal to favorites'
    });
  }
});

/**
 * @route   DELETE /api/meals/:id/favorite
 * @desc    Remove meal from user's favorites
 * @access  Private
 */
router.delete('/:id/favorite', authenticateToken, async (req, res) => {
  try {
    const mealId = req.params.id;
    const userId = req.user._id;

    await User.findByIdAndUpdate(userId, {
      $pull: { favoriteMeals: mealId }
    });

    res.json({
      status: 'success',
      message: 'Meal removed from favorites'
    });

  } catch (error) {
    console.error('Remove favorite error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to remove meal from favorites'
    });
  }
});

/**
 * @route   GET /api/meals/user/favorites
 * @desc    Get user's favorite meals
 * @access  Private
 */
router.get('/user/favorites', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: 'favoriteMeals',
        match: { isActive: true },
        populate: { path: 'createdBy', select: 'username' }
      });

    res.json({
      status: 'success',
      data: {
        favorites: user.favoriteMeals
      }
    });

  } catch (error) {
    console.error('Favorites fetch error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Could not fetch favorite meals'
    });
  }
});

/**
 * @route   GET /api/meals/categories/available
 * @desc    Get available meal categories and cuisines
 * @access  Public
 */
router.get('/categories/available', async (req, res) => {
  try {
    const categories = [
      { value: 'breakfast', label: 'Breakfast', emoji: '🍳' },
      { value: 'lunch', label: 'Lunch', emoji: '🥗' },
      { value: 'dinner', label: 'Dinner', emoji: '🍽️' },
      { value: 'snack', label: 'Snack', emoji: '🍿' },
      { value: 'dessert', label: 'Dessert', emoji: '🍰' },
      { value: 'beverage', label: 'Beverage', emoji: '🥤' },
      { value: 'appetizer', label: 'Appetizer', emoji: '🥨' }
    ];

    const cuisines = [
      { value: 'american', label: 'American', emoji: '🍔' },
      { value: 'italian', label: 'Italian', emoji: '🍝' },
      { value: 'mexican', label: 'Mexican', emoji: '🌮' },
      { value: 'chinese', label: 'Chinese', emoji: '🥢' },
      { value: 'japanese', label: 'Japanese', emoji: '🍣' },
      { value: 'indian', label: 'Indian', emoji: '🍛' },
      { value: 'mediterranean', label: 'Mediterranean', emoji: '🥙' },
      { value: 'french', label: 'French', emoji: '🥐' },
      { value: 'thai', label: 'Thai', emoji: '🍜' },
      { value: 'korean', label: 'Korean', emoji: '🍲' },
      { value: 'middle-eastern', label: 'Middle Eastern', emoji: '🧆' },
      { value: 'fusion', label: 'Fusion', emoji: '🌈' },
      { value: 'comfort-food', label: 'Comfort Food', emoji: '🍲' },
      { value: 'healthy', label: 'Healthy', emoji: '🥗' },
      { value: 'vegetarian', label: 'Vegetarian', emoji: '🥕' },
      { value: 'vegan', label: 'Vegan', emoji: '🌱' }
    ];

    const dietaryOptions = [
      { value: 'vegetarian', label: 'Vegetarian', emoji: '🥕' },
      { value: 'vegan', label: 'Vegan', emoji: '🌱' },
      { value: 'gluten-free', label: 'Gluten Free', emoji: '🌾' },
      { value: 'dairy-free', label: 'Dairy Free', emoji: '🥛' },
      { value: 'nut-free', label: 'Nut Free', emoji: '🥜' },
      { value: 'low-carb', label: 'Low Carb', emoji: '⚖️' },
      { value: 'keto', label: 'Keto', emoji: '🥑' },
      { value: 'paleo', label: 'Paleo', emoji: '🦕' },
      { value: 'halal', label: 'Halal', emoji: '☪️' },
      { value: 'kosher', label: 'Kosher', emoji: '✡️' }
    ];

    res.json({
      status: 'success',
      data: {
        categories,
        cuisines,
        dietaryOptions
      }
    });

  } catch (error) {
    console.error('Categories fetch error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Could not fetch categories'
    });
  }
});

module.exports = router;
