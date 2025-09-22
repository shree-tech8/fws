#!/bin/bash

echo "========================================="
echo "  Setting up Fitness with Shree Mobile"
echo "========================================="

# Create mobile app with Expo
echo "🚀 Creating Expo project..."
npx create-expo-app mobile --template blank

# Navigate to mobile directory
cd mobile

# Create directory structure
echo "📁 Creating directory structure..."
mkdir -p src/{components,screens/{auth,main,workout,diet,progress},navigation,contexts,services,styles,utils}
mkdir -p assets/{fonts,images}

echo "📦 Installing mobile dependencies..."

# Install navigation dependencies
npx expo install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs @react-navigation/drawer

# Install Expo dependencies
npx expo install @expo/vector-icons @react-native-async-storage/async-storage @react-native-community/netinfo expo-av expo-camera expo-constants expo-device expo-font expo-image-picker expo-notifications expo-secure-store expo-splash-screen expo-status-bar

# Install UI and utility libraries
npx expo install react-native-paper react-native-vector-icons react-native-gesture-handler react-native-reanimated react-native-safe-area-context react-native-screens react-native-svg expo-linear-gradient

# Install additional dependencies
npm install axios react-hook-form date-fns

echo "✅ Mobile dependencies installed successfully!"

# Go back to root directory
cd ..

echo "📱 Mobile setup complete!"
echo "Next steps:"
echo "1. Copy application files to mobile/ directory"
echo "2. Configure API endpoint in mobile/src/services/apiService.js"
echo "3. Run: cd mobile && npm start"
