import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../contexts/AuthContext';

// Navigators
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import OnboardingNavigator from './OnboardingNavigator';

// Components
import LoadingScreen from '../components/LoadingScreen';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const { isAuthenticated, isLoading, isOnboardingComplete, user } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        // Auth screens
        <Stack.Screen 
          name="Auth" 
          component={AuthNavigator}
          options={{ animationTypeForReplace: 'pop' }}
        />
      ) : !isOnboardingComplete || (user && needsProfileCompletion(user)) ? (
        // Onboarding screens
        <Stack.Screen 
          name="Onboarding" 
          component={OnboardingNavigator}
          options={{ animationTypeForReplace: 'push' }}
        />
      ) : (
        // Main app screens
        <Stack.Screen 
          name="Main" 
          component={MainNavigator}
          options={{ animationTypeForReplace: 'push' }}
        />
      )}
    </Stack.Navigator>
  );
};

// Helper function to check if user needs to complete profile
const needsProfileCompletion = (user) => {
  // Check if essential profile fields are missing
  const requiredFields = [
    'dateOfBirth',
    'gender',
    'height',
    'currentWeight',
    'targetWeight',
    'fitnessGoal',
    'activityLevel',
    'dietaryPreference'
  ];

  return requiredFields.some(field => {
    if (field === 'height' || field === 'currentWeight' || field === 'targetWeight') {
      return !user[field] || !user[field].value;
    }
    return !user[field];
  });
};

export default AppNavigator;
