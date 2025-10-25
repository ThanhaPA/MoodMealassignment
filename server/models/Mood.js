/**
 * Mood Model for MoodMeal Application
 * Tracks user moods and their meal preferences
 */

const mongoose = require('mongoose');

const moodSchema = new mongoose.Schema({
  // User who recorded this mood
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required for mood tracking']
  },
  
  // Mood information
  moodType: {
    type: String,
    required: [true, 'Mood type is required'],
    enum: {
      values: [
        'happy',
        'sad', 
        'stressed',
        'energetic',
        'tired',
        'anxious',
        'calm',
        'excited',
        'bored',
        'romantic',
        'comfort',
        'adventurous'
      ],
      message: 'Please select a valid mood type'
    }
  },
  
  // Mood intensity (1-10 scale)
  intensity: {
    type: Number,
    required: [true, 'Mood intensity is required'],
    min: [1, 'Intensity must be at least 1'],
    max: [10, 'Intensity cannot exceed 10']
  },
  
  // Optional mood description/notes
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  
  // Meal suggestions given for this mood
  suggestedMeals: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Meal'
  }],
  
  // Meal actually chosen by user (if any)
  chosenMeal: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Meal'
  },
  
  // User satisfaction with suggestions (1-5 rating)
  satisfactionRating: {
    type: Number,
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5']
  },
  
  // Context information
  timeOfDay: {
    type: String,
    enum: ['breakfast', 'lunch', 'dinner', 'snack'],
    required: [true, 'Time of day is required']
  },
  
  // Weather context (optional)
  weather: {
    type: String,
    enum: ['sunny', 'rainy', 'cloudy', 'snowy', 'windy', 'hot', 'cold']
  },
  
  // Social context
  socialContext: {
    type: String,
    enum: ['alone', 'family', 'friends', 'date', 'work']
  }
}, {
  timestamps: true
});

// Indexes for better query performance
moodSchema.index({ user: 1, createdAt: -1 });
moodSchema.index({ moodType: 1 });
moodSchema.index({ timeOfDay: 1 });

// Virtual for mood display name
moodSchema.virtual('displayName').get(function() {
  return this.moodType.charAt(0).toUpperCase() + this.moodType.slice(1);
});

// Static method to get mood statistics for a user
moodSchema.statics.getUserMoodStats = async function(userId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return await this.aggregate([
    {
      $match: {
        user: mongoose.Types.ObjectId(userId),
        createdAt: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: '$moodType',
        count: { $sum: 1 },
        avgIntensity: { $avg: '$intensity' },
        avgSatisfaction: { $avg: '$satisfactionRating' }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);
};

// Static method to get popular mood-meal combinations
moodSchema.statics.getPopularCombinations = async function() {
  return await this.aggregate([
    {
      $match: {
        chosenMeal: { $exists: true },
        satisfactionRating: { $gte: 4 }
      }
    },
    {
      $group: {
        _id: {
          mood: '$moodType',
          meal: '$chosenMeal'
        },
        count: { $sum: 1 },
        avgSatisfaction: { $avg: '$satisfactionRating' }
      }
    },
    {
      $lookup: {
        from: 'meals',
        localField: '_id.meal',
        foreignField: '_id',
        as: 'mealInfo'
      }
    },
    {
      $sort: { count: -1 }
    },
    {
      $limit: 20
    }
  ]);
};

module.exports = mongoose.model('Mood', moodSchema);
