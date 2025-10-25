/**
 * Database Seeder for MoodMeal Application
 * Populates database with sample users and meals for testing
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('./models/User');
const Meal = require('./models/Meal');
const Mood = require('./models/Mood');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB for seeding');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Sample users data
const sampleUsers = [
  {
    username: 'admin',
    email: 'admin@moodmeal.com',
    password: 'admin123',
    firstName: 'Admin',
    lastName: 'User',
    role: 'admin'
  },
  {
    username: 'johndoe',
    email: 'john@example.com',
    password: 'password123',
    firstName: 'John',
    lastName: 'Doe',
    role: 'user'
  },
  {
    username: 'janedoe',
    email: 'jane@example.com',
    password: 'password123',
    firstName: 'Jane',
    lastName: 'Doe',
    role: 'user'
  }
];

// Sample meals data
const sampleMeals = [
  // Happy mood meals
  {
    name: 'Sunshine Pancakes',
    description: 'Fluffy pancakes topped with fresh berries and maple syrup. Perfect for starting your day with a smile!',
    imageURL: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=500&h=300&fit=crop',
    moodTags: ['happy', 'energetic'],
    category: 'breakfast',
    cuisine: 'american',
    dietary: ['vegetarian'],
    prepTime: 20,
    difficulty: 'easy',
    ingredients: [
      { name: 'Flour', quantity: '2', unit: 'cups' },
      { name: 'Eggs', quantity: '2', unit: 'pieces' },
      { name: 'Milk', quantity: '1.5', unit: 'cups' },
      { name: 'Berries', quantity: '1', unit: 'cup' }
    ],
    instructions: [
      { step: 1, description: 'Mix dry ingredients in a bowl' },
      { step: 2, description: 'Whisk eggs and milk together' },
      { step: 3, description: 'Combine wet and dry ingredients' },
      { step: 4, description: 'Cook pancakes on griddle' }
    ],
    tags: ['breakfast', 'sweet', 'comfort'],
    averageRating: 4.8,
    totalRatings: 25,
    timesOrdered: 45
  },
  {
    name: 'Rainbow Buddha Bowl',
    description: 'A colorful and nutritious bowl packed with quinoa, roasted vegetables, and tahini dressing.',
    imageURL: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&h=300&fit=crop',
    moodTags: ['happy', 'energetic', 'healthy'],
    category: 'lunch',
    cuisine: 'healthy',
    dietary: ['vegan', 'gluten-free'],
    prepTime: 35,
    difficulty: 'medium',
    ingredients: [
      { name: 'Quinoa', quantity: '1', unit: 'cup' },
      { name: 'Mixed vegetables', quantity: '2', unit: 'cups' },
      { name: 'Tahini', quantity: '3', unit: 'tbsp' },
      { name: 'Lemon juice', quantity: '2', unit: 'tbsp' }
    ],
    instructions: [
      { step: 1, description: 'Cook quinoa according to package directions' },
      { step: 2, description: 'Roast vegetables in oven' },
      { step: 3, description: 'Prepare tahini dressing' },
      { step: 4, description: 'Assemble bowl with all ingredients' }
    ],
    tags: ['healthy', 'colorful', 'vegetarian'],
    averageRating: 4.6,
    totalRatings: 32,
    timesOrdered: 28
  },
  
  // Comfort mood meals
  {
    name: 'Classic Mac and Cheese',
    description: 'Creamy, cheesy comfort food that warms the soul. Made with three types of cheese for ultimate satisfaction.',
    imageURL: 'https://images.unsplash.com/photo-1543339494-b4cd4f7ba686?w=500&h=300&fit=crop',
    moodTags: ['comfort', 'sad', 'stressed'],
    category: 'dinner',
    cuisine: 'comfort-food',
    dietary: ['vegetarian'],
    prepTime: 25,
    difficulty: 'easy',
    ingredients: [
      { name: 'Macaroni pasta', quantity: '1', unit: 'lb' },
      { name: 'Cheddar cheese', quantity: '2', unit: 'cups' },
      { name: 'Milk', quantity: '2', unit: 'cups' },
      { name: 'Butter', quantity: '4', unit: 'tbsp' }
    ],
    instructions: [
      { step: 1, description: 'Cook pasta according to package directions' },
      { step: 2, description: 'Make cheese sauce with butter, milk, and cheese' },
      { step: 3, description: 'Combine pasta and cheese sauce' },
      { step: 4, description: 'Bake until golden on top' }
    ],
    tags: ['comfort', 'cheesy', 'hearty'],
    averageRating: 4.9,
    totalRatings: 67,
    timesOrdered: 89
  },
  {
    name: 'Chicken Noodle Soup',
    description: 'Homemade chicken soup with tender noodles and vegetables. The ultimate comfort food for any mood.',
    imageURL: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=500&h=300&fit=crop',
    moodTags: ['comfort', 'sad', 'tired', 'calm'],
    category: 'dinner',
    cuisine: 'comfort-food',
    dietary: [],
    prepTime: 45,
    difficulty: 'medium',
    ingredients: [
      { name: 'Chicken breast', quantity: '1', unit: 'lb' },
      { name: 'Egg noodles', quantity: '8', unit: 'oz' },
      { name: 'Carrots', quantity: '2', unit: 'pieces' },
      { name: 'Celery', quantity: '2', unit: 'stalks' }
    ],
    instructions: [
      { step: 1, description: 'Simmer chicken in broth until tender' },
      { step: 2, description: 'Remove chicken and shred' },
      { step: 3, description: 'Add vegetables and noodles to broth' },
      { step: 4, description: 'Return chicken to pot and season' }
    ],
    tags: ['soup', 'comfort', 'homestyle'],
    averageRating: 4.7,
    totalRatings: 43,
    timesOrdered: 52
  },

  // Energetic mood meals
  {
    name: 'Açaí Power Bowl',
    description: 'Energizing açaí bowl topped with granola, fresh fruits, and chia seeds. Perfect for an energy boost!',
    imageURL: 'https://images.unsplash.com/photo-1511690743698-d9d85f2fbf38?w=500&h=300&fit=crop',
    moodTags: ['energetic', 'happy', 'healthy'],
    category: 'breakfast',
    cuisine: 'healthy',
    dietary: ['vegan', 'gluten-free'],
    prepTime: 10,
    difficulty: 'easy',
    ingredients: [
      { name: 'Açaí puree', quantity: '1', unit: 'packet' },
      { name: 'Banana', quantity: '1', unit: 'piece' },
      { name: 'Granola', quantity: '0.5', unit: 'cup' },
      { name: 'Berries', quantity: '0.5', unit: 'cup' }
    ],
    instructions: [
      { step: 1, description: 'Blend açaí with banana and a splash of liquid' },
      { step: 2, description: 'Pour into bowl' },
      { step: 3, description: 'Top with granola and berries' },
      { step: 4, description: 'Add chia seeds and enjoy' }
    ],
    tags: ['superfood', 'energizing', 'antioxidants'],
    averageRating: 4.5,
    totalRatings: 38,
    timesOrdered: 41
  },

  // Stressed mood meals
  {
    name: 'Green Goddess Smoothie',
    description: 'A calming green smoothie with spinach, banana, and coconut milk. Helps reduce stress naturally.',
    imageURL: 'https://images.unsplash.com/photo-1553279374-83a9fb488b14?w=500&h=300&fit=crop',
    moodTags: ['stressed', 'anxious', 'calm'],
    category: 'beverage',
    cuisine: 'healthy',
    dietary: ['vegan', 'dairy-free'],
    prepTime: 5,
    difficulty: 'easy',
    ingredients: [
      { name: 'Spinach', quantity: '2', unit: 'cups' },
      { name: 'Banana', quantity: '1', unit: 'piece' },
      { name: 'Coconut milk', quantity: '1', unit: 'cup' },
      { name: 'Honey', quantity: '1', unit: 'tbsp' }
    ],
    instructions: [
      { step: 1, description: 'Add all ingredients to blender' },
      { step: 2, description: 'Blend until smooth' },
      { step: 3, description: 'Pour into glass and serve' }
    ],
    tags: ['smoothie', 'green', 'calming'],
    averageRating: 4.3,
    totalRatings: 29,
    timesOrdered: 33
  },

  // Romantic mood meals
  {
    name: 'Pasta Carbonara for Two',
    description: 'Elegant and creamy pasta dish perfect for a romantic dinner. Made with pancetta, eggs, and parmesan.',
    imageURL: 'https://images.unsplash.com/photo-1621996346565-e3dbc353d2e5?w=500&h=300&fit=crop',
    moodTags: ['romantic', 'excited'],
    category: 'dinner',
    cuisine: 'italian',
    dietary: [],
    prepTime: 20,
    difficulty: 'medium',
    ingredients: [
      { name: 'Spaghetti', quantity: '8', unit: 'oz' },
      { name: 'Pancetta', quantity: '4', unit: 'oz' },
      { name: 'Eggs', quantity: '2', unit: 'pieces' },
      { name: 'Parmesan cheese', quantity: '1', unit: 'cup' }
    ],
    instructions: [
      { step: 1, description: 'Cook pasta until al dente' },
      { step: 2, description: 'Crisp pancetta in pan' },
      { step: 3, description: 'Whisk eggs with cheese' },
      { step: 4, description: 'Toss hot pasta with egg mixture' }
    ],
    tags: ['romantic', 'italian', 'creamy'],
    averageRating: 4.8,
    totalRatings: 41,
    timesOrdered: 37
  },

  // Adventurous mood meals
  {
    name: 'Korean BBQ Tacos',
    description: 'Fusion tacos with Korean marinated beef, kimchi, and sriracha mayo. An adventure for your taste buds!',
    imageURL: 'https://images.unsplash.com/photo-1565299585323-38174c0ac1b1?w=500&h=300&fit=crop',
    moodTags: ['adventurous', 'excited', 'energetic'],
    category: 'dinner',
    cuisine: 'fusion',
    dietary: [],
    prepTime: 30,
    difficulty: 'medium',
    ingredients: [
      { name: 'Beef bulgogi', quantity: '1', unit: 'lb' },
      { name: 'Corn tortillas', quantity: '8', unit: 'pieces' },
      { name: 'Kimchi', quantity: '0.5', unit: 'cup' },
      { name: 'Sriracha mayo', quantity: '0.25', unit: 'cup' }
    ],
    instructions: [
      { step: 1, description: 'Marinate and cook beef bulgogi' },
      { step: 2, description: 'Warm tortillas' },
      { step: 3, description: 'Assemble tacos with beef and kimchi' },
      { step: 4, description: 'Drizzle with sriracha mayo' }
    ],
    tags: ['fusion', 'spicy', 'creative'],
    averageRating: 4.6,
    totalRatings: 34,
    timesOrdered: 29
  },

  // Tired mood meals
  {
    name: 'Energy Bite Balls',
    description: 'No-bake energy bites with dates, nuts, and cocoa powder. Perfect quick energy boost when you\'re tired.',
    imageURL: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=500&h=300&fit=crop',
    moodTags: ['tired', 'energetic'],
    category: 'snack',
    cuisine: 'healthy',
    dietary: ['vegan', 'gluten-free'],
    prepTime: 15,
    difficulty: 'easy',
    ingredients: [
      { name: 'Dates', quantity: '1', unit: 'cup' },
      { name: 'Almonds', quantity: '0.5', unit: 'cup' },
      { name: 'Cocoa powder', quantity: '2', unit: 'tbsp' },
      { name: 'Coconut flakes', quantity: '0.25', unit: 'cup' }
    ],
    instructions: [
      { step: 1, description: 'Process dates until paste forms' },
      { step: 2, description: 'Add nuts and cocoa powder' },
      { step: 3, description: 'Roll into balls' },
      { step: 4, description: 'Roll in coconut flakes' }
    ],
    tags: ['energy', 'no-bake', 'healthy'],
    averageRating: 4.4,
    totalRatings: 27,
    timesOrdered: 31
  }
];

// Seed function
const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Meal.deleteMany({});
    await Mood.deleteMany({});
    console.log('🗑️ Cleared existing data');

    // Create users
    const createdUsers = [];
    for (const userData of sampleUsers) {
      const user = new User(userData);
      await user.save();
      createdUsers.push(user);
      console.log(`✅ Created user: ${user.username}`);
    }

    // Find admin user for meal creation
    const adminUser = createdUsers.find(user => user.role === 'admin');

    // Create meals
    const createdMeals = [];
    for (const mealData of sampleMeals) {
      const meal = new Meal({
        ...mealData,
        createdBy: adminUser._id
      });
      await meal.save();
      createdMeals.push(meal);
      console.log(`✅ Created meal: ${meal.name}`);
    }

    console.log('🎉 Database seeding completed successfully!');
    console.log(`📊 Created ${createdUsers.length} users and ${createdMeals.length} meals`);
    
    // Display login credentials
    console.log('\n🔑 Login Credentials:');
    console.log('Admin: admin@moodmeal.com / admin123');
    console.log('User: john@example.com / password123');
    console.log('User: jane@example.com / password123');

  } catch (error) {
    console.error('❌ Seeding error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    process.exit(0);
  }
};

// Run seeder
connectDB().then(seedDatabase);

module.exports = { seedDatabase };
