# 🔧 Troubleshooting Guide - Fitness with Shree

## 🚨 Common Setup Issues

### 1. Prerequisites Problems

#### Node.js Version Issues
```bash
# Check current version
node --version

# If version < 16, update Node.js
# Download latest from: https://nodejs.org/

# On Mac with Homebrew:
brew install node

# Clear npm cache if needed
npm cache clean --force
```

#### MongoDB Connection Issues
```bash
# Check if MongoDB is running locally
mongosh

# If not running:
# Windows: net start MongoDB
# Mac: brew services start mongodb-community  
# Linux: sudo systemctl start mongod

# For MongoDB Atlas:
# Verify connection string format:
# mongodb+srv://username:password@cluster.mongodb.net/database

# Test connection:
mongosh "your-connection-string"
```

#### Expo CLI Problems
```bash
# Install/update Expo CLI
npm install -g expo-cli @expo/cli

# If permission issues on Mac/Linux:
sudo npm install -g expo-cli @expo/cli

# Verify installation
expo --version
```

### 2. Backend Issues

#### Port Already in Use
```bash
# Error: EADDRINUSE :::3000
# Kill process on port 3000
npx kill-port 3000

# Or find and kill manually
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:3000 | xargs kill -9
```

#### Environment Variables Not Loading
```bash
# Check if .env file exists
ls backend/.env

# Verify .env format (no spaces around =)
# Correct:   JWT_SECRET=mysecret
# Incorrect: JWT_SECRET = mysecret

# Test loading:
cd backend
node -e "require('dotenv').config(); console.log(process.env.JWT_SECRET)"
```

#### MongoDB Connection Errors
```bash
# Error: MongoServerError: bad auth
# Check username/password in connection string

# Error: ENOTFOUND
# Check network connection and cluster URL

# Error: MongooseServerSelectionError
# Verify MongoDB is running:
mongosh

# Check firewall settings for MongoDB Atlas
```

#### Missing Dependencies
```bash
cd backend
rm -rf node_modules package-lock.json
npm install

# If specific module missing:
npm install express mongoose bcryptjs jsonwebtoken
```

### 3. Mobile App Issues

#### Metro Bundler Issues
```bash
# Clear Metro cache
cd mobile
expo start --clear

# Or manually clear:
npx expo start --clear
rm -rf node_modules/.cache
```

#### Expo Dependencies Issues
```bash
# Fix dependency conflicts
npx expo install --fix

# If React Native version mismatch:
npx expo upgrade

# For specific package issues:
npx expo install package-name
```

#### Simulator/Emulator Problems
```bash
# iOS Simulator not found:
sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer

# Android emulator issues:
# Verify Android Studio and SDK are installed
# Check environment variables:
echo $ANDROID_HOME
echo $ANDROID_SDK_ROOT

# React Navigation issues:
cd mobile
npx expo install react-native-screens react-native-safe-area-context
```

#### Network Connection Issues
```bash
# API not reachable from mobile app
# Check mobile/src/services/apiService.js
# For Android emulator, use: http://10.0.2.2:3000/api
# For iOS simulator, use: http://localhost:3000/api
# For physical device, use your computer's IP: http://192.168.1.xxx:3000/api

# Find your IP:
# Windows: ipconfig
# Mac/Linux: ifconfig | grep inet
```

### 4. Database Issues

#### MongoDB Not Starting
```bash
# Check MongoDB service status
# Windows:
sc query MongoDB

# Mac:
brew services list | grep mongodb

# Linux:
sudo systemctl status mongod

# Start MongoDB:
# Windows: net start MongoDB
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod
```

#### Database Connection Refused
```bash
# Check MongoDB is listening on correct port
netstat -an | grep 27017

# Verify MongoDB configuration
# Check mongod.conf for bind_ip settings

# For Atlas: Check IP whitelist
# Add your IP or use 0.0.0.0/0 for development
```

#### Authentication Failed
```bash
# Check credentials in connection string
# Format: mongodb+srv://username:password@cluster.mongodb.net/database

# Special characters in password need URL encoding:
# @ becomes %40
# : becomes %3A
# etc.
```

### 5. Development Issues

#### Hot Reload Not Working
```bash
# Backend (nodemon):
cd backend
rm -rf node_modules
npm install
npm run dev

# Mobile (Expo):
cd mobile
expo start --clear
# Enable Fast Refresh in Expo DevTools
```

#### CORS Issues
```bash
# If frontend can't reach backend API
# Check backend/server.js has:
app.use(cors());

# Or configure specific origins:
app.use(cors({
  origin: ['http://localhost:3000', 'exp://localhost:19000']
}));
```

#### Authentication Issues
```bash
# JWT token problems
# Check token in AsyncStorage:
# In React Native Debugger:
import AsyncStorage from '@react-native-async-storage/async-storage';
AsyncStorage.getItem('authToken').then(console.log);

# Verify JWT secret matches between frontend/backend
```

## 🔍 Debugging Tips

### Backend Debugging
```bash
# Enable debug logs
DEBUG=* npm run dev

# Check API endpoints:
curl http://localhost:3000/health
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"123456"}'
```

### Mobile Debugging
```bash
# Enable Remote Debugging
# In Expo DevTools, click "Debug in Chrome"

# Check network requests
# Use React Native Flipper or React Native Debugger

# View AsyncStorage:
# Chrome DevTools > Application > Storage
```

### Database Debugging
```bash
# Connect to database directly
mongosh "your-connection-string"

# List databases
show dbs

# Use fitness database
use fitness-with-shree

# Check collections
show collections

# Query users
db.users.find().limit(5)
```

## 📱 Platform-Specific Issues

### iOS Issues
```bash
# Build failed in Xcode
# Update Xcode to latest version
# Clear derived data:
rm -rf ~/Library/Developer/Xcode/DerivedData

# CocoaPods issues:
cd mobile/ios
pod install --repo-update

# Simulator issues:
xcrun simctl erase all
```

### Android Issues
```bash
# Gradle build failed
cd mobile/android
./gradlew clean

# SDK issues:
# Update Android SDK in Android Studio
# Accept all licenses:
sdkmanager --licenses

# Emulator issues:
# Create new AVD in Android Studio
# Increase emulator RAM allocation
```

## 🔄 Complete Reset (Last Resort)

If nothing works, try a complete reset:

```bash
# 1. Clean everything
rm -rf node_modules package-lock.json
rm -rf backend/node_modules backend/package-lock.json  
rm -rf mobile/node_modules mobile/package-lock.json

# 2. Clear caches
npm cache clean --force
expo clear

# 3. Reinstall everything
npm install
cd backend && npm install
cd ../mobile && npm install

# 4. Reset Expo
expo logout
expo login

# 5. Restart services
# Kill all Node processes
# Restart MongoDB
# Clear Metro cache: expo start --clear
```

## 📞 Getting More Help

### Log Collection
When asking for help, provide these logs:

```bash
# Backend logs
cd backend
npm run dev > backend.log 2>&1

# Mobile logs  
cd mobile
expo start > mobile.log 2>&1

# System info
node --version
npm --version
expo --version
mongosh --version
```

### Check These First
1. ✅ All prerequisites installed correctly
2. ✅ Environment variables configured  
3. ✅ MongoDB running and accessible
4. ✅ No port conflicts (3000, 19000, 19001)
5. ✅ Network connectivity between services
6. ✅ Latest versions of dependencies

### Resources
- [Node.js Documentation](https://nodejs.org/docs/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Expo Documentation](https://docs.expo.dev/)
- [React Native Troubleshooting](https://reactnative.dev/docs/troubleshooting)

**Remember: Most issues are configuration-related. Double-check environment variables and service connections first! 🔍**
