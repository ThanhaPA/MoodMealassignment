/**
 * Mood Routes for MoodMeal Application
 * Handles mood tracking, history, and statistics
 */

const express = require('express');
const Mood = require('../models/Mood');
const Meal = require('../models/Meal');
const User = require('../models/User');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

/**
 * @route   POST /api/moods
 * @desc    Create a new mood entry
 * @access  Private
 */
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      moodType,
      intensity,
      description,
      timeOfDay,
      weather,
      socialContext
    } = req.body;

    // Validation
    if (!moodType || !intensity || !timeOfDay) {
      return res.status(400).json({
        status: 'error',
        message: 'Mood type, intensity, and time of day are required'
      });
    }

    // Create mood entry
    const mood = new Mood({
      user: req.user._id,
      moodType,
      intensity,
      description,
      timeOfDay,
      weather,
      socialContext
    });

    // Get meal suggestions based on mood
    const suggestedMeals = await Meal.findByMood(moodType, {
      category: timeOfDay === 'snack' ? 'snack' : timeOfDay,
      limit: 5
    });

    mood.suggestedMeals = suggestedMeals.map(meal => meal._id);
    
    await mood.save();

    // Add mood to user's history
    await User.findByIdAndUpdate(req.user._id, {
      $push: { moodHistory: mood._id }
    });

    // Populate the response
    const populatedMood = await Mood.findById(mood._id)
      .populate('suggestedMeals', 'name description imageURL averageRating moodTags cuisine')
      .populate('user', 'username');

    res.status(201).json({
      status: 'success',
      message: 'Mood recorded successfully',
      data: {
        mood: populatedMood
      }
    });

  } catch (error) {
    console.error('Mood creation error:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        status: 'error',
        message: messages.join(', ')
      });
    }

    res.status(500).json({
      status: 'error',
      message: 'Failed to record mood'
    });
  }
});

/**
 * @route   GET /api/moods
 * @desc    Get user's mood history
 * @access  Private
 */
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      moodType = null, 
      timeOfDay = null,
      startDate = null,
      endDate = null 
    } = req.query;

    // Build query
    const query = { user: req.user._id };
    
    if (moodType) query.moodType = moodType;
    if (timeOfDay) query.timeOfDay = timeOfDay;
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    // Get moods with pagination
    const moods = await Mood.find(query)
      .populate('suggestedMeals', 'name imageURL averageRating')
      .populate('chosenMeal', 'name imageURL averageRating')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Mood.countDocuments(query);

    res.json({
      status: 'success',
      data: {
        moods,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });

  } catch (error) {
    console.error('Mood history fetch error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Could not fetch mood history'
    });
  }
});

/**
 * @route   GET /api/moods/:id
 * @desc    Get specific mood entry
 * @access  Private
 */
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const mood = await Mood.findOne({
      _id: req.params.id,
      user: req.user._id
    })
      .populate('suggestedMeals', 'name description imageURL averageRating moodTags cuisine dietary')
      .populate('chosenMeal', 'name description imageURL averageRating moodTags cuisine dietary')
      .populate('user', 'username');

    if (!mood) {
      return res.status(404).json({
        status: 'error',
        message: 'Mood entry not found'
      });
    }

    res.json({
      status: 'success',
      data: {
        mood
      }
    });

  } catch (error) {
    console.error('Mood fetch error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Could not fetch mood entry'
    });
  }
});

/**
 * @route   PUT /api/moods/:id/choose-meal
 * @desc    Update mood entry with chosen meal
 * @access  Private
 */
router.put('/:id/choose-meal', authenticateToken, async (req, res) => {
  try {
    const { mealId } = req.body;

    if (!mealId) {
      return res.status(400).json({
        status: 'error',
        message: 'Meal ID is required'
      });
    }

    // Find mood entry
    const mood = await Mood.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!mood) {
      return res.status(404).json({
        status: 'error',
        message: 'Mood entry not found'
      });
    }

    // Verify meal exists
    const meal = await Meal.findById(mealId);
    if (!meal) {
      return res.status(404).json({
        status: 'error',
        message: 'Meal not found'
      });
    }

    // Update mood with chosen meal
    mood.chosenMeal = mealId;
    await mood.save();

    // Increment meal order count
    await meal.incrementOrderCount();

    const updatedMood = await Mood.findById(mood._id)
      .populate('chosenMeal', 'name description imageURL averageRating')
      .populate('suggestedMeals', 'name imageURL averageRating');

    res.json({
      status: 'success',
      message: 'Meal choice recorded successfully',
      data: {
        mood: updatedMood
      }
    });

  } catch (error) {
    console.error('Meal choice error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to record meal choice'
    });
  }
});

/**
 * @route   PUT /api/moods/:id/rate
 * @desc    Rate the mood/meal suggestion experience
 * @access  Private
 */
router.put('/:id/rate', authenticateToken, async (req, res) => {
  try {
    const { satisfactionRating } = req.body;

    if (!satisfactionRating || satisfactionRating < 1 || satisfactionRating > 5) {
      return res.status(400).json({
        status: 'error',
        message: 'Satisfaction rating must be between 1 and 5'
      });
    }

    const mood = await Mood.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id
      },
      { satisfactionRating },
      { new: true }
    ).populate('chosenMeal', 'name imageURL');

    if (!mood) {
      return res.status(404).json({
        status: 'error',
        message: 'Mood entry not found'
      });
    }

    // If there's a chosen meal, update its rating
    if (mood.chosenMeal) {
      const meal = await Meal.findById(mood.chosenMeal._id);
      if (meal) {
        await meal.updateRating(satisfactionRating);
      }
    }

    res.json({
      status: 'success',
      message: 'Rating recorded successfully',
      data: {
        mood
      }
    });

  } catch (error) {
    console.error('Rating error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to record rating'
    });
  }
});

/**
 * @route   GET /api/moods/stats/overview
 * @desc    Get mood statistics overview
 * @access  Private
 */
router.get('/stats/overview', authenticateToken, async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const userId = req.user._id;
    
    // Get mood statistics
    const moodStats = await Mood.getUserMoodStats(userId, parseInt(days));
    
    // Get mood trends over time
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    
    const trendData = await Mood.aggregate([
      {
        $match: {
          user: userId,
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            mood: "$moodType"
          },
          count: { $sum: 1 },
          avgIntensity: { $avg: "$intensity" }
        }
      },
      {
        $sort: { "_id.date": 1 }
      }
    ]);

    // Get satisfaction trends
    const satisfactionTrends = await Mood.aggregate([
      {
        $match: {
          user: userId,
          satisfactionRating: { $exists: true },
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          avgSatisfaction: { $avg: "$satisfactionRating" },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { "_id": 1 }
      }
    ]);

    res.json({
      status: 'success',
      data: {
        moodStats,
        trendData,
        satisfactionTrends,
        period: `${days} days`
      }
    });

  } catch (error) {
    console.error('Stats overview error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Could not fetch mood statistics'
    });
  }
});

/**
 * @route   GET /api/moods/insights/popular-combinations (Admin only)
 * @desc    Get popular mood-meal combinations across all users
 * @access  Private/Admin
 */
router.get('/insights/popular-combinations', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const popularCombinations = await Mood.getPopularCombinations();

    res.json({
      status: 'success',
      data: {
        popularCombinations
      }
    });

  } catch (error) {
    console.error('Popular combinations error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Could not fetch popular combinations'
    });
  }
});

/**
 * @route   DELETE /api/moods/:id
 * @desc    Delete mood entry
 * @access  Private
 */
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const mood = await Mood.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!mood) {
      return res.status(404).json({
        status: 'error',
        message: 'Mood entry not found'
      });
    }

    // Remove from user's mood history
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { moodHistory: mood._id }
    });

    res.json({
      status: 'success',
      message: 'Mood entry deleted successfully'
    });

  } catch (error) {
    console.error('Mood deletion error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete mood entry'
    });
  }
});

/**
 * @route   GET /api/moods/types/available
 * @desc    Get available mood types and their descriptions
 * @access  Public
 */
router.get('/types/available', async (req, res) => {
  try {
    const moodTypes = [
      { 
        value: 'happy', 
        label: 'Happy', 
        description: 'Feeling joyful and content',
        color: '#FFD700',
        emoji: '😊'
      },
      { 
        value: 'sad', 
        label: 'Sad', 
        description: 'Feeling down or melancholy',
        color: '#6495ED',
        emoji: '😢'
      },
      { 
        value: 'stressed', 
        label: 'Stressed', 
        description: 'Feeling overwhelmed or tense',
        color: '#FF6347',
        emoji: '😰'
      },
      { 
        value: 'energetic', 
        label: 'Energetic', 
        description: 'Feeling full of energy and vitality',
        color: '#32CD32',
        emoji: '⚡'
      },
      { 
        value: 'tired', 
        label: 'Tired', 
        description: 'Feeling exhausted or worn out',
        color: '#9370DB',
        emoji: '😴'
      },
      { 
        value: 'anxious', 
        label: 'Anxious', 
        description: 'Feeling worried or nervous',
        color: '#FF4500',
        emoji: '😟'
      },
      { 
        value: 'calm', 
        label: 'Calm', 
        description: 'Feeling peaceful and relaxed',
        color: '#20B2AA',
        emoji: '😌'
      },
      { 
        value: 'excited', 
        label: 'Excited', 
        description: 'Feeling enthusiastic and eager',
        color: '#FF1493',
        emoji: '🤩'
      },
      { 
        value: 'bored', 
        label: 'Bored', 
        description: 'Feeling unstimulated or restless',
        color: '#808080',
        emoji: '😑'
      },
      { 
        value: 'romantic', 
        label: 'Romantic', 
        description: 'Feeling loving and affectionate',
        color: '#FF69B4',
        emoji: '💕'
      },
      { 
        value: 'comfort', 
        label: 'Need Comfort', 
        description: 'Seeking warmth and consolation',
        color: '#DEB887',
        emoji: '🤗'
      },
      { 
        value: 'adventurous', 
        label: 'Adventurous', 
        description: 'Feeling bold and ready to try new things',
        color: '#FF8C00',
        emoji: '🌟'
      }
    ];

    res.json({
      status: 'success',
      data: {
        moodTypes
      }
    });

  } catch (error) {
    console.error('Mood types fetch error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Could not fetch mood types'
    });
  }
});

module.exports = router;
