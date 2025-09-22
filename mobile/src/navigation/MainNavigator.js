import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from 'react-native-paper';

// Tab Screens
import HomeScreen from '../screens/main/HomeScreen';
import WorkoutNavigator from './WorkoutNavigator';
import DietNavigator from './DietNavigator';
import ProgressNavigator from './ProgressNavigator';
import ProfileNavigator from './ProfileNavigator';

// Modal/Stack Screens
import NotificationScreen from '../screens/main/NotificationScreen';
import ChatbotScreen from '../screens/main/ChatbotScreen';
import SettingsScreen from '../screens/main/SettingsScreen';
import CameraScreen from '../screens/main/CameraScreen';

// Components
import CustomDrawerContent from '../components/CustomDrawerContent';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

// Tab Navigator
const TabNavigator = () => {
  const theme = useTheme();

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          switch (route.name) {
            case 'Home':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Workouts':
              iconName = focused ? 'fitness' : 'fitness-outline';
              break;
            case 'Diet':
              iconName = focused ? 'restaurant' : 'restaurant-outline';
              break;
            case 'Progress':
              iconName = focused ? 'analytics' : 'analytics-outline';
              break;
            case 'Profile':
              iconName = focused ? 'person' : 'person-outline';
              break;
            default:
              iconName = 'help-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.outline,
          paddingBottom: 5,
          paddingTop: 5,
          height: 65,
        },
        tabBarLabelStyle: {
          fontFamily: 'Roboto-Medium',
          fontSize: 12,
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{ tabBarLabel: 'Home' }}
      />
      
      <Tab.Screen 
        name="Workouts" 
        component={WorkoutNavigator}
        options={{ tabBarLabel: 'Workouts' }}
      />
      
      <Tab.Screen 
        name="Diet" 
        component={DietNavigator}
        options={{ tabBarLabel: 'Diet' }}
      />
      
      <Tab.Screen 
        name="Progress" 
        component={ProgressNavigator}
        options={{ tabBarLabel: 'Progress' }}
      />
      
      <Tab.Screen 
        name="Profile" 
        component={ProfileNavigator}
        options={{ tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  );
};

// Main Stack Navigator (includes modals and other screens)
const MainStackNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
      }}
    >
      <Stack.Screen 
        name="TabNavigator" 
        component={TabNavigator}
      />
      
      {/* Modal Screens */}
      <Stack.Group screenOptions={{ presentation: 'modal' }}>
        <Stack.Screen 
          name="Notifications" 
          component={NotificationScreen}
          options={{
            headerShown: true,
            title: 'Notifications',
            gestureDirection: 'vertical',
          }}
        />
        
        <Stack.Screen 
          name="Chatbot" 
          component={ChatbotScreen}
          options={{
            headerShown: true,
            title: 'Fitness Assistant',
            gestureDirection: 'vertical',
          }}
        />
        
        <Stack.Screen 
          name="Camera" 
          component={CameraScreen}
          options={{
            headerShown: false,
            gestureDirection: 'vertical',
          }}
        />
      </Stack.Group>

      {/* Regular Stack Screens */}
      <Stack.Screen 
        name="Settings" 
        component={SettingsScreen}
        options={{
          headerShown: true,
          title: 'Settings',
          animation: 'slide_from_right',
        }}
      />
    </Stack.Navigator>
  );
};

// Drawer Navigator (optional - for trainer accounts)
const DrawerNavigator = () => {
  const theme = useTheme();

  return (
    <Drawer.Navigator
      screenOptions={{
        headerShown: false,
        drawerStyle: {
          backgroundColor: theme.colors.surface,
        },
        drawerActiveTintColor: theme.colors.primary,
        drawerInactiveTintColor: theme.colors.onSurface,
      }}
      drawerContent={(props) => <CustomDrawerContent {...props} />}
    >
      <Drawer.Screen 
        name="MainStack" 
        component={MainStackNavigator}
        options={{
          drawerLabel: 'Dashboard',
          drawerIcon: ({ color }) => (
            <Ionicons name="home-outline" size={24} color={color} />
          ),
        }}
      />
    </Drawer.Navigator>
  );
};

// Main Navigator - chooses between drawer and stack based on user role
const MainNavigator = () => {
  // You can add logic here to check user role and show drawer for trainers
  // For now, we'll use the stack navigator for all users
  return <MainStackNavigator />;
};

export default MainNavigator;
