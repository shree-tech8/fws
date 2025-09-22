# ⚡ Quick Start Guide - Fitness with Shree

## 🎯 Prerequisites Check

Run these commands to verify you have everything installed:

```bash
# Check Node.js (should be v16+)
node --version

# Check npm (should be 8+)
npm --version

# Check if MongoDB is available
mongosh --version
# OR check if you have MongoDB Atlas connection string

# Check Expo CLI
expo --version
```

## 🚀 1-Minute Setup

### Step 1: Clone and Setup
```bash
# Create project directory
mkdir fitness-with-shree
cd fitness-with-shree

# Make setup scripts executable (Mac/Linux)
chmod +x setup-backend.sh setup-mobile.sh

# Run automated setup
# Windows:
setup-complete.bat

# Mac/Linux:
./setup-backend.sh && ./setup-mobile.sh
```

### Step 2: Configure Environment
```bash
# Copy environment template
cp env-template.txt backend/.env

# Edit backend/.env with your values:
# - MongoDB connection string
# - JWT secret
# - Firebase credentials (optional for now)
```

**Minimum required .env configuration:**
```env
MONGODB_URI=mongodb://localhost:27017/fitness-with-shree
PORT=3000
JWT_SECRET=your_super_secret_jwt_key_change_this
NODE_ENV=development
```

### Step 3: Start MongoDB
```bash
# Local MongoDB:
# Windows: net start MongoDB
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod

# OR use MongoDB Atlas cloud database
```

### Step 4: Copy Application Files
Copy all the application files from this project into your directory structure:

```
fitness-with-shree/
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   └── services/
├── mobile/
│   ├── App.js
│   ├── package.json
│   └── src/
└── README.md
```

### Step 5: Start the Application
```bash
# Terminal 1: Start Backend
cd backend
npm run dev

# Terminal 2: Start Mobile App
cd mobile
npm start
```

## ✅ Verify Setup

### Test Backend
```bash
# Should return success message
curl http://localhost:3000/health
```

### Test Mobile App
1. Scan QR code with Expo Go app on your phone
2. OR press 'i' for iOS simulator
3. OR press 'a' for Android emulator

## 🎯 First Steps in the App

1. **Register a new account** - Create user profile
2. **Complete onboarding** - Set fitness goals and preferences  
3. **Explore features**:
   - Browse workout exercises
   - Log a meal
   - Track water intake
   - Chat with AI assistant

## 🆘 Quick Troubleshooting

### Backend won't start
```bash
# Check if port 3000 is in use
npx kill-port 3000

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Mobile app won't start
```bash
# Clear Expo cache
expo start --clear

# Fix dependencies
npx expo install --fix
```

### Database connection error
```bash
# Check MongoDB is running
mongosh

# Verify connection string in .env file
echo $MONGODB_URI
```

## 🎉 What's Next?

Once everything is running:

1. **Explore the code** - Check out the clean, modular architecture
2. **Test features** - Try workout tracking, meal logging, progress monitoring
3. **Customize** - Modify themes, add features, integrate with external APIs
4. **Deploy** - Follow the deployment guide when ready for production

## 📞 Need Help?

- Check **SETUP-GUIDE.md** for detailed instructions
- Look at console logs for error messages
- Verify all environment variables are configured
- Make sure MongoDB is running and accessible

**Happy coding! 🚀**
