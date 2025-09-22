import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance } from 'react-native';

// Theme types
const ThemeActionTypes = {
  SET_THEME: 'SET_THEME',
  TOGGLE_THEME: 'TOGGLE_THEME',
  SET_SYSTEM_THEME: 'SET_SYSTEM_THEME',
};

// Initial state
const initialState = {
  isDarkMode: false,
  themeMode: 'light', // 'light', 'dark', 'system'
  systemTheme: Appearance.getColorScheme() || 'light',
};

// Theme reducer
const themeReducer = (state, action) => {
  switch (action.type) {
    case ThemeActionTypes.SET_THEME:
      return {
        ...state,
        themeMode: action.payload,
        isDarkMode: action.payload === 'dark' || 
          (action.payload === 'system' && state.systemTheme === 'dark'),
      };
    
    case ThemeActionTypes.TOGGLE_THEME:
      const newMode = state.themeMode === 'light' ? 'dark' : 'light';
      return {
        ...state,
        themeMode: newMode,
        isDarkMode: newMode === 'dark',
      };
    
    case ThemeActionTypes.SET_SYSTEM_THEME:
      return {
        ...state,
        systemTheme: action.payload,
        isDarkMode: state.themeMode === 'system' ? 
          action.payload === 'dark' : state.isDarkMode,
      };
    
    default:
      return state;
  }
};

// Create context
const ThemeContext = createContext();

// Theme provider component
export const ThemeProvider = ({ children }) => {
  const [state, dispatch] = useReducer(themeReducer, initialState);

  // Load saved theme preference on app start
  useEffect(() => {
    loadThemePreference();
    
    // Listen for system theme changes
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      dispatch({
        type: ThemeActionTypes.SET_SYSTEM_THEME,
        payload: colorScheme || 'light',
      });
    });

    return () => subscription?.remove();
  }, []);

  // Save theme preference whenever it changes
  useEffect(() => {
    saveThemePreference(state.themeMode);
  }, [state.themeMode]);

  const loadThemePreference = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('themeMode');
      if (savedTheme) {
        dispatch({
          type: ThemeActionTypes.SET_THEME,
          payload: savedTheme,
        });
      } else {
        // Default to system theme if no preference saved
        dispatch({
          type: ThemeActionTypes.SET_THEME,
          payload: 'system',
        });
      }
    } catch (error) {
      console.error('Error loading theme preference:', error);
    }
  };

  const saveThemePreference = async (themeMode) => {
    try {
      await AsyncStorage.setItem('themeMode', themeMode);
    } catch (error) {
      console.error('Error saving theme preference:', error);
    }
  };

  // Set specific theme
  const setTheme = (themeMode) => {
    dispatch({
      type: ThemeActionTypes.SET_THEME,
      payload: themeMode,
    });
  };

  // Toggle between light and dark
  const toggleTheme = () => {
    dispatch({ type: ThemeActionTypes.TOGGLE_THEME });
  };

  // Get current theme colors based on mode
  const getCurrentTheme = () => {
    // This would return the appropriate theme object
    // For now, we'll return a basic structure
    return {
      isDark: state.isDarkMode,
      colors: state.isDarkMode ? darkColors : lightColors,
    };
  };

  const value = {
    ...state,
    setTheme,
    toggleTheme,
    getCurrentTheme,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

// Hook to use theme context
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// Light theme colors
const lightColors = {
  primary: '#00C851',
  background: '#FFFFFF',
  surface: '#F8F9FA',
  text: '#212529',
  textSecondary: '#6C757D',
  border: '#DEE2E6',
};

// Dark theme colors
const darkColors = {
  primary: '#00C851',
  background: '#121212',
  surface: '#1E1E1E',
  text: '#FFFFFF',
  textSecondary: '#B0B0B0',
  border: '#404040',
};
