# 🚀 Complete Setup Guide - Fitness with Shree

Follow this step-by-step guide to set up your development environment.

## 📋 Prerequisites Checklist

Before starting, make sure you have:
- [ ] Node.js (v16 or higher)
- [ ] Git
- [ ] MongoDB (local or Atlas)
- [ ] Code editor (VS Code recommended)

## 🎯 Quick Setup (Automated)

### Option 1: Windows Users
```bash
# Run the automated setup script
./setup-complete.bat
```

### Option 2: Mac/Linux Users
```bash
# Make scripts executable
chmod +x setup-backend.sh setup-mobile.sh

# Run backend setup
./setup-backend.sh

# Run mobile setup
./setup-mobile.sh
```

## 🔧 Manual Setup (Detailed)

### Step 1: Install Prerequisites

#### 1.1 Install Node.js
```bash
# Download from https://nodejs.org/
# Verify installation
node --version  # Should be v16+
npm --version   # Should be 8+
```

#### 1.2 Install Git
```bash
# Download from https://git-scm.com/
git --version
```

#### 1.3 Set Up MongoDB

**Option A: Local MongoDB**
```bash
# Windows: Download from https://www.mongodb.com/try/download/community

# Mac:
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community

# Linux (Ubuntu):
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
```

**Option B: MongoDB Atlas (Recommended)**
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create free account
3. Create cluster
4. Get connection string

#### 1.4 Install Expo CLI
```bash
npm install -g expo-cli @expo/cli
expo --version
```

### Step 2: Project Setup

#### 2.1 Create Project Structure
```bash
# Create main directory
mkdir fitness-with-shree
cd fitness-with-shree

# Initialize git
git init
```

#### 2.2 Backend Setup
```bash
# Create backend directory
mkdir backend
cd backend

# Initialize package.json
npm init -y

# Install dependencies
npm install express mongoose bcryptjs jsonwebtoken cors dotenv multer cloudinary socket.io firebase-admin node-cron express-rate-limit helmet compression morgan joi openai axios

# Install dev dependencies
npm install --save-dev nodemon

# Create directory structure
mkdir models routes middleware services utils uploads

# Go back to root
cd ..
```

#### 2.3 Mobile App Setup
```bash
# Create mobile app
npx create-expo-app mobile --template blank
cd mobile

# Install navigation dependencies
npx expo install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs @react-navigation/drawer

# Install UI and utility dependencies
npx expo install @expo/vector-icons @react-native-async-storage/async-storage @react-native-community/netinfo expo-av expo-camera expo-constants expo-device expo-font expo-image-picker expo-notifications expo-secure-store expo-splash-screen expo-status-bar react-native-paper react-native-vector-icons react-native-gesture-handler react-native-reanimated react-native-safe-area-context react-native-screens react-native-svg expo-linear-gradient

# Install additional dependencies
npm install axios react-hook-form date-fns

# Create directory structure
mkdir -p src/{components,screens/{auth,main,workout,diet,progress},navigation,contexts,services,styles,utils}
mkdir -p assets/{fonts,images}

# Go back to root
cd ..
```

### Step 3: Configuration

#### 3.1 Backend Configuration
```bash
# Copy environment template
cp env-template.txt backend/.env

# Edit the .env file with your actual values
```

**Edit backend/.env with your values:**
```env
MONGODB_URI=mongodb://localhost:27017/fitness-with-shree
PORT=3000
JWT_SECRET=your_super_secret_jwt_key_here
# Add other configuration values...
```

#### 3.2 Mobile App Configuration
**Edit mobile/src/services/apiService.js:**
```javascript
const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3000/api'  // Your local backend
  : 'https://your-production-api.com/api';
```

### Step 4: Database Setup

#### 4.1 Start MongoDB (if using local)
```bash
# Windows (if installed as service):
net start MongoDB

# Mac:
brew services start mongodb-community

# Linux:
sudo systemctl start mongod

# Verify connection:
mongosh
# Should connect successfully
```

#### 4.2 Create Database
```javascript
// In mongosh:
use fitness-with-shree
db.users.insertOne({test: "connection"})
db.users.deleteOne({test: "connection"})
```

### Step 5: External Services Setup

#### 5.1 Firebase Setup (for Push Notifications)
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create new project
3. Add Android/iOS app
4. Enable Authentication and Cloud Messaging
5. Download service account key
6. Update .env with Firebase credentials

#### 5.2 Cloudinary Setup (for Media Uploads)
1. Go to [Cloudinary](https://cloudinary.com/)
2. Create free account
3. Get cloud name, API key, and secret
4. Update .env with Cloudinary credentials

#### 5.3 OpenAI Setup (for AI Chatbot)
1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Create account and get API key
3. Update .env with OpenAI API key

### Step 6: Copy Application Files

Copy all the application files I created earlier into their respective directories:

```bash
# Backend files
backend/
├── server.js
├── models/
├── routes/
├── middleware/
└── services/

# Mobile files
mobile/
├── App.js
├── src/
│   ├── navigation/
│   ├── contexts/
│   ├── services/
│   ├── styles/
│   └── screens/
```

### Step 7: Start the Application

#### 7.1 Start Backend
```bash
cd backend
npm run dev
# Should see: "Fitness with Shree API server running on port 3000"
```

#### 7.2 Start Mobile App
```bash
cd mobile
npm start
# or
expo start
```

#### 7.3 Test the Setup
```bash
# Test backend API
curl http://localhost:3000/health
# Should return: {"status":"OK","message":"Fitness with Shree API is running"}

# For mobile app:
# Scan QR code with Expo Go app (iOS/Android)
# Or press 'i' for iOS simulator, 'a' for Android emulator
```

## 🔍 Troubleshooting

### Common Issues

#### Backend Issues
```bash
# Port already in use
# Kill process on port 3000
npx kill-port 3000

# MongoDB connection error
# Check if MongoDB is running
mongosh

# Missing dependencies
npm install
```

#### Mobile App Issues
```bash
# Metro bundler issues
expo start --clear

# Dependency issues
npx expo install --fix

# iOS simulator not found
sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer
```

### Environment Variables Missing
Make sure all required environment variables are set:
```bash
# Check if .env file exists
ls backend/.env

# Verify environment variables are loaded
node -e "require('dotenv').config({path: './backend/.env'}); console.log(process.env.MONGODB_URI)"
```

## ✅ Verification Checklist

- [ ] Node.js and npm installed
- [ ] MongoDB running and accessible
- [ ] Backend server starts without errors
- [ ] Mobile app builds and runs
- [ ] API endpoints respond correctly
- [ ] Database connection successful
- [ ] Environment variables configured

## 🎯 Next Steps

1. **Test the API**: Use Postman or curl to test backend endpoints
2. **Run Mobile App**: Test on simulator/device
3. **Create Test User**: Register a new user account
4. **Explore Features**: Test workout, diet, and progress tracking
5. **Setup Firebase**: Configure push notifications
6. **Deploy**: Follow deployment guide when ready

## 📞 Getting Help

If you encounter issues:
1. Check the troubleshooting section above
2. Verify all prerequisites are installed
3. Check environment variables configuration
4. Look at console logs for error messages
5. Create an issue with error details

**Happy coding! 🚀**
