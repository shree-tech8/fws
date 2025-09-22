@echo off
echo Setting up Fitness with Shree Mobile App...

REM Create mobile directory structure
mkdir mobile
cd mobile

REM Initialize Expo project
echo Initializing Expo project...
npx create-expo-app . --template blank

REM Create directory structure
mkdir src
mkdir src\components
mkdir src\screens
mkdir src\screens\auth
mkdir src\screens\main
mkdir src\screens\workout
mkdir src\screens\diet
mkdir src\screens\progress
mkdir src\navigation
mkdir src\contexts
mkdir src\services
mkdir src\styles
mkdir src\utils
mkdir assets
mkdir assets\fonts
mkdir assets\images

echo Mobile directory structure created!

REM Install dependencies
echo Installing mobile dependencies...
npx expo install @expo/vector-icons @react-native-async-storage/async-storage @react-native-community/netinfo @react-navigation/bottom-tabs @react-navigation/native @react-navigation/native-stack @react-navigation/drawer expo-av expo-camera expo-constants expo-device expo-font expo-image-picker expo-notifications expo-secure-store expo-splash-screen expo-status-bar react-native-chart-kit react-native-elements react-native-gesture-handler react-native-linear-gradient react-native-paper react-native-reanimated react-native-safe-area-context react-native-screens react-native-svg react-native-vector-icons react-native-video expo-linear-gradient react-hook-form date-fns lottie-react-native react-native-modal react-native-calendars react-native-progress axios

echo Mobile dependencies installed successfully!
cd ..
echo Next: Configure the mobile app and run it
pause
