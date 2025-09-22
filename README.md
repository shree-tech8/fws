# Fitness with Shree - Complete Fitness Application

A comprehensive full-stack fitness application designed to provide personalized training, nutrition guidance, and progress tracking. Built with Node.js/Express backend and React Native mobile frontend.

## 🏋️‍♂️ Features

### 🔐 User Authentication
- Email/password registration and login
- Social login (Google/Apple integration)
- JWT-based secure authentication
- Role-based access control (User, Trainer, Admin)
- Profile management with comprehensive user details

### 🍎 Diet & Nutrition
- **Food Database**: Extensive library of food items with nutritional information
- **Recipe Management**: Custom recipes with ingredient tracking
- **Meal Planning**: Personalized meal plans based on dietary preferences (Veg/Non-veg/Vegan/Pescatarian)
- **Food Logging**: Track daily meals and calorie intake
- **Water Tracking**: Monitor daily hydration goals
- **Nutrition Analytics**: Detailed nutritional breakdown and insights

### 💪 Workout Management
- **Exercise Library**: Comprehensive exercise database with instructions and videos
- **Workout Categories**: 
  - Bodybuilding
  - Fat Loss
  - Yoga & Pranayama
  - Breathing Exercises
  - Cardio
  - Strength Training
  - Home/Gym workouts
  - Indoor/Outdoor exercises
- **Custom Workout Plans**: Trainer-created personalized workout routines
- **Session Tracking**: Real-time workout logging with sets, reps, and weights
- **Progress Monitoring**: Track strength gains and performance improvements

### 📊 Progress Tracking
- **Body Measurements**: Weight, body fat, muscle mass, and circumference tracking
- **Goal Setting**: SMART goal creation and progress monitoring
- **Achievement System**: Badges and rewards for milestones
- **Progress Photos**: Visual progress tracking
- **Analytics Dashboard**: Comprehensive progress reports and insights
- **Habit Tracking**: Daily habits monitoring (meditation, steps, etc.)

### 🤖 AI-Powered Assistant
- **Intelligent Chatbot**: FAQ-based and AI-powered fitness guidance
- **Query Resolution**: Instant answers to fitness and nutrition questions
- **Trainer Escalation**: Seamless handoff to human trainers when needed
- **Quick Replies**: Common action shortcuts

### 🔔 Smart Notifications
- **Workout Reminders**: Personalized scheduling based on user preferences
- **Meal Reminders**: Customizable meal time notifications
- **Water Reminders**: Hydration tracking alerts
- **Progress Updates**: Weekly/monthly progress summaries
- **Achievement Notifications**: Celebrate milestones and accomplishments
- **Motivational Quotes**: Daily inspiration and motivation

### 👥 Community & Trainer Features
- **Trainer Dashboard**: Client management and progress monitoring
- **Client Assignment**: Trainer-client relationship management
- **Custom Plans**: Personalized workout and diet plan creation
- **Communication**: Direct messaging between trainers and clients
- **Group Management**: Community features for motivation and support

### 📱 Additional Features
- **Sleep Tracking**: Monitor sleep quality and duration
- **Mood Tracking**: Daily mood logging and trends
- **Wearables Integration**: (Future) Fitbit, Apple Watch, Google Fit compatibility
- **Subscription Management**: Premium features and payment processing
- **Admin Panel**: Complete system administration and content management

## 🏗️ Architecture

### Backend (Node.js/Express)
```
backend/
├── server.js                 # Main server file
├── models/                   # MongoDB/Mongoose models
│   ├── User.js              # User authentication and profiles
│   ├── Diet.js              # Food items, recipes, meal plans
│   ├── Workout.js           # Exercises, workout plans, sessions
│   ├── Progress.js          # Measurements, goals, achievements
│   ├── Notification.js      # Notification system
│   └── Chatbot.js           # AI assistant and FAQ
├── routes/                   # API routes
│   ├── auth.js              # Authentication endpoints
│   ├── user.js              # User management
│   ├── diet.js              # Nutrition and meal tracking
│   ├── workout.js           # Exercise and workout management
│   ├── progress.js          # Progress tracking and goals
│   ├── notification.js      # Notification management
│   ├── chatbot.js           # AI assistant endpoints
│   ├── admin.js             # Admin panel endpoints
│   └── tracker.js           # Additional tracking features
├── middleware/               # Custom middleware
│   ├── auth.js              # Authentication middleware
│   └── errorHandler.js      # Error handling
├── services/                 # Business logic services
│   ├── notificationService.js # Push notification service
│   └── scheduleService.js    # Automated scheduling
└── package.json             # Dependencies and scripts
```

### Frontend (React Native)
```
mobile/
├── App.js                   # Main app component
├── src/
│   ├── components/          # Reusable UI components
│   ├── screens/             # Screen components
│   │   ├── auth/           # Authentication screens
│   │   ├── main/           # Main app screens
│   │   ├── workout/        # Workout-related screens
│   │   ├── diet/           # Diet and nutrition screens
│   │   └── progress/       # Progress tracking screens
│   ├── navigation/          # Navigation configuration
│   │   ├── AppNavigator.js  # Main app navigation
│   │   ├── AuthNavigator.js # Authentication flow
│   │   └── MainNavigator.js # Main app tabs and stacks
│   ├── contexts/            # React Context providers
│   │   ├── AuthContext.js   # Authentication state
│   │   ├── ThemeContext.js  # Theme management
│   │   ├── ApiContext.js    # API state management
│   │   └── NotificationContext.js # Notification handling
│   ├── services/            # API and external services
│   │   └── apiService.js    # HTTP client and API calls
│   ├── styles/              # Styling and themes
│   │   └── theme.js         # App theme configuration
│   └── utils/               # Utility functions
└── package.json             # Dependencies and scripts
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- React Native development environment
- Expo CLI
- Firebase account (for push notifications)

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fitness-with-shree
   ```

2. **Install backend dependencies**
   ```bash
   npm run install-backend
   ```

3. **Environment Configuration**
   ```bash
   cp .env.example .env
   ```
   
   Configure the following environment variables:
   ```env
   # Database
   MONGODB_URI=mongodb://localhost:27017/fitness-with-shree
   
   # JWT Secret
   JWT_SECRET=your_super_secret_jwt_key
   
   # Server Configuration
   PORT=3000
   NODE_ENV=development
   
   # Firebase (for push notifications)
   FIREBASE_PROJECT_ID=your_firebase_project_id
   FIREBASE_PRIVATE_KEY=your_firebase_private_key
   FIREBASE_CLIENT_EMAIL=your_firebase_client_email
   
   # Cloudinary (for image/video uploads)
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   
   # OpenAI (for chatbot)
   OPENAI_API_KEY=your_openai_api_key
   ```

4. **Start the backend server**
   ```bash
   npm run dev
   ```
   
   The server will be running at `http://localhost:3000`

### Mobile App Setup

1. **Install mobile dependencies**
   ```bash
   npm run install-mobile
   ```

2. **Configure API endpoint**
   Update the API_BASE_URL in `mobile/src/services/apiService.js`:
   ```javascript
   const API_BASE_URL = 'http://your-backend-url:3000/api';
   ```

3. **Start the mobile app**
   ```bash
   npm run mobile
   ```

4. **Run on device/simulator**
   ```bash
   # For iOS
   npm run ios
   
   # For Android
   npm run android
   ```

## 📱 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/google` - Google OAuth login
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/logout` - User logout

### Diet & Nutrition Endpoints
- `GET /api/diet/food-items` - Get food items
- `POST /api/diet/food-items` - Create food item (trainers)
- `GET /api/diet/recipes` - Get recipes
- `POST /api/diet/recipes` - Create recipe (trainers)
- `GET /api/diet/meal-plans` - Get meal plans
- `POST /api/diet/food-log` - Log food intake
- `PUT /api/diet/food-log/:logId/water` - Update water intake

### Workout Endpoints
- `GET /api/workouts/exercises` - Get exercises
- `POST /api/workouts/exercises` - Create exercise (trainers)
- `GET /api/workouts/plans` - Get workout plans
- `POST /api/workouts/sessions` - Start workout session
- `PUT /api/workouts/sessions/:sessionId/complete` - Complete workout

### Progress Tracking Endpoints
- `GET /api/progress/measurements` - Get body measurements
- `POST /api/progress/measurements` - Add new measurement
- `GET /api/progress/goals` - Get user goals
- `POST /api/progress/goals` - Create new goal
- `GET /api/progress/achievements` - Get achievements

### Notification Endpoints
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark notification as read
- `GET /api/notifications/preferences` - Get notification preferences
- `PUT /api/notifications/preferences` - Update preferences

## 🔧 Configuration

### Firebase Setup
1. Create a Firebase project
2. Enable Authentication and Cloud Messaging
3. Download the service account key
4. Configure environment variables

### Cloudinary Setup
1. Create a Cloudinary account
2. Get your cloud name, API key, and secret
3. Configure environment variables

### MongoDB Setup
1. Install MongoDB locally or use MongoDB Atlas
2. Create a database named `fitness-with-shree`
3. Configure connection string in environment variables

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
```

### Mobile Testing
```bash
cd mobile
npm test
```

## 🚀 Deployment

### Backend Deployment
1. **Heroku Deployment**
   ```bash
   heroku create fitness-with-shree-api
   heroku config:set NODE_ENV=production
   heroku config:set MONGODB_URI=your_production_db_url
   git push heroku main
   ```

2. **Docker Deployment**
   ```bash
   docker build -t fitness-with-shree-backend .
   docker run -p 3000:3000 fitness-with-shree-backend
   ```

### Mobile App Deployment
1. **iOS App Store**
   ```bash
   cd mobile
   expo build:ios
   ```

2. **Google Play Store**
   ```bash
   cd mobile
   expo build:android
   ```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- React Native community for excellent mobile development framework
- Express.js for robust backend framework
- MongoDB for flexible database solution
- Firebase for push notification services
- All the open-source contributors who made this project possible

## 📞 Support

For support, email support@fitnesswithshree.com or join our Discord community.

## 🗺️ Roadmap

### Phase 1 (Current)
- ✅ Core authentication system
- ✅ Basic workout and diet tracking
- ✅ Progress monitoring
- ✅ Push notifications

### Phase 2 (Next)
- 🔄 Advanced AI coaching
- 🔄 Social features and community
- 🔄 Wearable device integration
- 🔄 Video calling with trainers

### Phase 3 (Future)
- 📋 Marketplace for trainers
- 📋 Advanced analytics and insights
- 📋 Nutrition delivery integration
- 📋 Corporate wellness programs

---

**Built with ❤️ for the fitness community**
