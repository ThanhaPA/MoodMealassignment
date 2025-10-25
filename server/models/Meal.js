/**
 * Meal Model for MoodMeal Application
 * Defines meal information and their mood associations
 */

const mongoose = require('mongoose');

const mealSchema = new mongoose.Schema({
  // Basic meal information
  name: {
    type: String,
    required: [true, 'Meal name is required'],
    trim: true,
    maxlength: [100, 'Meal name cannot exceed 100 characters']
  },
  
  description: {
    type: String,
    required: [true, 'Meal description is required'],
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  
  // Image URL for the meal
  imageURL: {
    type: String,
    required: [true, 'Image URL is required'],
    trim: true,
    validate: {
      validator: function(v) {
  // allow image URLs with or without an explicit file extension (accept
  // Unsplash-style URLs that include query params but no extension)
  return /^https?:\/\/.+(\.(jpg|jpeg|png|gif|webp))?(\?.*)?$/i.test(v);
      },
      message: 'Please provide a valid image URL'
    }
  },
  
  // Mood associations - meals can be associated with multiple moods
  moodTags: [{
    type: String,
    required: true,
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
      message: 'Please select valid mood tags'
    }
  }],
  
  // Meal category
  category: {
    type: String,
    required: [true, 'Meal category is required'],
    enum: {
      values: [
        'breakfast',
        'lunch', 
        'dinner',
        'snack',
        'dessert',
        'beverage',
        'appetizer'
      ],
      message: 'Please select a valid meal category'
    }
  },
  
  // Cuisine type
  cuisine: {
    type: String,
    required: [true, 'Cuisine type is required'],
    enum: [
      'american',
      'italian',
      'mexican',
      'chinese',
      'japanese',
      'indian',
      'mediterranean',
      'french',
      'thai',
      'korean',
      'middle-eastern',
      'fusion',
      'comfort-food',
      'healthy',
      'vegetarian',
      'vegan'
    ]
  },
  
  // Nutritional and dietary information
  dietary: [{
    type: String,
    enum: [
      'vegetarian',
      'vegan',
      'gluten-free',
      'dairy-free',
      'nut-free',
      'low-carb',
      'keto',
      'paleo',
      'halal',
      'kosher'
    ]
  }],
  
  // Preparation details
  prepTime: {
    type: Number, // in minutes
    min: [1, 'Preparation time must be at least 1 minute'],
    max: [480, 'Preparation time cannot exceed 8 hours']
  },
  
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  
  // Ingredients list
  ingredients: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    quantity: {
      type: String,
      required: true
    },
    unit: {
      type: String,
      required: true
    }
  }],
  
  // Cooking instructions
  instructions: [{
    step: {
      type: Number,
      required: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    }
  }],
  
  // Ratings and statistics
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  
  totalRatings: {
    type: Number,
    default: 0
  },
  
  timesOrdered: {
    type: Number,
    default: 0
  },
  
  // Admin/Creator information
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  
  // SEO and search optimization
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  
  searchKeywords: {
    type: String,
    trim: true,
    lowercase: true
  }
}, {
  timestamps: true
});

// Indexes for better query performance
mealSchema.index({ moodTags: 1 });
mealSchema.index({ category: 1 });
mealSchema.index({ cuisine: 1 });
mealSchema.index({ averageRating: -1 });
mealSchema.index({ createdAt: -1 });
mealSchema.index({ name: 'text', description: 'text', tags: 'text' });

// Virtual for rating display
mealSchema.virtual('displayRating').get(function() {
  return Math.round(this.averageRating * 10) / 10;
});

// Pre-save middleware to generate search keywords
mealSchema.pre('save', function(next) {
  if (this.isModified('name') || this.isModified('description') || this.isModified('tags')) {
    const keywords = [
      this.name,
      this.description,
      ...this.tags,
      ...this.moodTags,
      this.cuisine,
      this.category
    ].join(' ').toLowerCase();
    
    this.searchKeywords = keywords;
  }
  next();
});

// Static method to find meals by mood
mealSchema.statics.findByMood = async function(moodType, options = {}) {
  const {
    category = null,
    cuisine = null,
    dietary = [],
    limit = 10,
    minRating = 0
  } = options;
  
  const query = {
    moodTags: moodType,
    isActive: true,
    averageRating: { $gte: minRating }
  };
  
  if (category) query.category = category;
  if (cuisine) query.cuisine = cuisine;
  if (dietary.length > 0) query.dietary = { $in: dietary };
  
  return await this.find(query)
    .sort({ averageRating: -1, timesOrdered: -1 })
    .limit(limit)
    .populate('createdBy', 'username');
};

// Static method to get popular meals
mealSchema.statics.getPopular = async function(limit = 10) {
  return await this.find({ isActive: true })
    .sort({ timesOrdered: -1, averageRating: -1 })
    .limit(limit)
    .populate('createdBy', 'username');
};

// Instance method to update rating
mealSchema.methods.updateRating = async function(newRating) {
  const totalScore = this.averageRating * this.totalRatings + newRating;
  this.totalRatings += 1;
  this.averageRating = totalScore / this.totalRatings;
  return await this.save();
};

// Instance method to increment order count
mealSchema.methods.incrementOrderCount = async function() {
  this.timesOrdered += 1;
  return await this.save();
};

module.exports = mongoose.model('Meal', mealSchema);
