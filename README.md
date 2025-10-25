# MoodMeal - Mood-Based Meal Suggestion Tracker

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) application that suggests meals based on users' current moods. Users can track their emotions and receive personalized meal recommendations, creating a unique connection between mood and food preferences.

## 🚀 Features

### Backend (Node.js + Express + MongoDB)
- **User Authentication**: JWT-based auth with signup/login/logout
- **Mood Tracking**: Record mood type, intensity, time of day, and context
- **Meal Management**: CRUD operations for meal database
- **Smart Suggestions**: Algorithm matches meals to moods
- **Rating System**: Users can rate meal experiences
- **Admin Dashboard**: Manage users and meals
- **Analytics**: Track mood patterns and meal preferences

### Frontend (React.js)
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **Mood Input**: Interactive mood selection interface
- **Meal Suggestions**: Visual meal recommendations
- **History Tracking**: View past moods and meals
- **User Profile**: Manage account and view statistics
- **Real-time Updates**: Dynamic content updates

### Database (MongoDB)
- **User Collection**: Authentication and profile data
- **Mood Collection**: Mood entries with context
- **Meal Collection**: Comprehensive meal database
- **Relationships**: Linked data for analytics

## 🛠️ Tech Stack

- **Frontend**: React.js, React Router, Axios, Tailwind CSS
- **Backend**: Node.js, Express.js, JWT, bcrypt
- **Database**: MongoDB with Mongoose ODM
- **Security**: Helmet, Rate Limiting, Input Validation
- **Development**: Nodemon, CORS, Environment Variables

## 📁 Project Structure

```
project224142/
├── client/                 # React frontend
│   ├── public/
│   │   ├── index.html
│   │   └── manifest.json
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   │   └── Navbar.js
│   │   ├── context/        # React context providers
│   │   │   └── AuthContext.js
│   │   ├── pages/         # Main page components
│   │   │   ├── Home.js
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── MoodInput.js
│   │   │   ├── SuggestedMeals.js
│   │   │   ├── MealHistory.js
│   │   │   ├── Profile.js
│   │   │   └── AdminDashboard.js
│   │   ├── services/      # API services
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
├── server/                # Node.js backend
│   ├── config/
│   │   └── database.js    # MongoDB configuration
│   ├── middleware/
│   │   └── auth.js        # JWT authentication
│   ├── models/            # Mongoose schemas
│   │   ├── User.js
│   │   ├── Mood.js
│   │   └── Meal.js
│   ├── routes/            # API endpoints
│   │   ├── users.js
│   │   ├── moods.js
│   │   └── meals.js
│   ├── .env              # Environment variables
│   ├── server.js         # Main server file
│   ├── seed.js           # Database seeder
│   └── package.json
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd project224142
   ```

2. **Install server dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install client dependencies**
   ```bash
   cd ../client
   npm install
   ```

4. **Configure environment variables**
   ```bash
   cd ../server
   cp .env.example .env
   ```
   
   Edit `.env` file:
   ```env
   MONGODB_URI=mongodb://localhost:27017/moodmeal
   JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
   JWT_EXPIRE=7d
   PORT=5000
   NODE_ENV=development
   ```

5. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   
   # Or use MongoDB Atlas cloud database
   ```

6. **Seed the database**
   ```bash
   cd server
   npm run seed
   ```

7. **Start the development servers**
   
   Terminal 1 (Backend):
   ```bash
   cd server
   npm run dev
   ```
   
   Terminal 2 (Frontend):
   ```bash
   cd client
   npm start
   ```

8. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000/api
   - Health Check: http://localhost:5000/api/health

## 👤 Demo Accounts

After seeding the database, you can use these accounts:

- **Admin Account**
  - Email: admin@moodmeal.com
  - Password: admin123

- **User Account**
  - Email: john@example.com
  - Password: password123

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - User login
- `GET /api/users/profile` - Get user profile (protected)
- `PUT /api/users/profile` - Update profile (protected)

### Mood Endpoints
- `POST /api/moods` - Create mood entry (protected)
- `GET /api/moods` - Get user's mood history (protected)
- `PUT /api/moods/:id/choose-meal` - Select meal for mood (protected)
- `PUT /api/moods/:id/rate` - Rate mood experience (protected)

### Meal Endpoints
- `GET /api/meals` - Get meals (public)
- `GET /api/meals/suggestions/:moodType` - Get meal suggestions (public)
- `POST /api/meals` - Create meal (admin only)
- `PUT /api/meals/:id` - Update meal (admin only)

## 🎯 Core Features Explained

### Mood Tracking
Users select their current mood from 12 predefined options:
- Happy, Sad, Stressed, Energetic, Tired, Anxious
- Calm, Excited, Bored, Romantic, Comfort, Adventurous

Each mood entry includes:
- Intensity level (1-10)
- Time of day (breakfast/lunch/dinner/snack)
- Optional context (weather, social situation)
- Personal notes

### Meal Suggestion Algorithm
The system suggests meals based on:
- Primary mood type matching
- Time of day appropriateness
- User dietary preferences
- Historical ratings and preferences
- Meal popularity and ratings

### Rating and Learning
- Users rate meal experiences (1-5 stars)
- Ratings improve future suggestions
- System learns user preferences over time
- Analytics track mood-meal correlations

## 🔒 Security Features

- JWT token-based authentication
- Password hashing with bcrypt
- Rate limiting on API endpoints
- Input validation and sanitization
- CORS configuration
- Helmet.js security headers
- Environment variable protection

## 🎨 UI/UX Features

- Responsive design for all devices
- Interactive mood selection interface
- Beautiful meal cards with images
- Smooth animations and transitions
- Loading states and error handling
- Accessibility considerations

## 📊 Database Schema

### User Model
```javascript
{
  username: String (unique),
  email: String (unique),
  password: String (hashed),
  firstName: String,
  lastName: String,
  role: ['user', 'admin'],
  moodHistory: [ObjectId],
  favoriteMeals: [ObjectId],
  createdAt: Date,
  updatedAt: Date
}
```

### Mood Model
```javascript
{
  user: ObjectId,
  moodType: String (enum),
  intensity: Number (1-10),
  timeOfDay: String (enum),
  description: String,
  suggestedMeals: [ObjectId],
  chosenMeal: ObjectId,
  satisfactionRating: Number (1-5),
  weather: String,
  socialContext: String,
  createdAt: Date
}
```

### Meal Model
```javascript
{
  name: String,
  description: String,
  imageURL: String,
  moodTags: [String],
  category: String (enum),
  cuisine: String (enum),
  dietary: [String],
  ingredients: [Object],
  instructions: [Object],
  averageRating: Number,
  totalRatings: Number,
  createdBy: ObjectId,
  createdAt: Date
}
```

## 🚀 Deployment

### Backend Deployment (Heroku/Railway/DigitalOcean)
1. Set environment variables on hosting platform
2. Configure MongoDB Atlas for production database
3. Update CORS origins for production frontend URL
4. Set NODE_ENV=production

### Frontend Deployment (Netlify/Vercel)
1. Build the React app: `npm run build`
2. Set REACT_APP_API_URL to production backend URL
3. Configure redirects for React Router

## 🔧 Development Scripts

### Server
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run seed` - Seed database with sample data

### Client
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Team

- **Development**: Full-stack MERN development
- **Design**: Modern, responsive UI/UX
- **Backend**: Scalable API architecture
- **Database**: Optimized MongoDB schema

## 🔮 Future Enhancements

- Machine learning for better meal suggestions
- Social features (share moods/meals with friends)
- Recipe integration with cooking instructions
- Meal planning and shopping lists
- Mobile app development
- Integration with fitness trackers
- Nutritional analysis
- Meal photo upload and recognition
- Multi-language support
- Advanced analytics dashboard

## 🐛 Known Issues

- Image loading fallbacks needed for meal photos
- Rate limiting could be more sophisticated
- Search functionality could be enhanced
- Mobile optimization ongoing

## 📞 Support

For support, email support@moodmeal.com or create an issue in the repository.

---

Built with ❤️ by the MoodMeal Team
