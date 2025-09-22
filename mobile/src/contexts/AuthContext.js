import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiService } from '../services/apiService';

// Auth states
const AuthActionTypes = {
  SET_LOADING: 'SET_LOADING',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGOUT: 'LOGOUT',
  UPDATE_USER: 'UPDATE_USER',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  SET_ONBOARDING_COMPLETE: 'SET_ONBOARDING_COMPLETE',
};

// Initial state
const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
  isOnboardingComplete: false,
};

// Auth reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AuthActionTypes.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };
    
    case AuthActionTypes.LOGIN_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    
    case AuthActionTypes.LOGOUT:
      return {
        ...initialState,
        isLoading: false,
      };
    
    case AuthActionTypes.UPDATE_USER:
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };
    
    case AuthActionTypes.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };
    
    case AuthActionTypes.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };
    
    case AuthActionTypes.SET_ONBOARDING_COMPLETE:
      return {
        ...state,
        isOnboardingComplete: action.payload,
      };
    
    default:
      return state;
  }
};

// Create context
const AuthContext = createContext();

// Auth provider component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Check for existing auth data on app start
  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      dispatch({ type: AuthActionTypes.SET_LOADING, payload: true });
      
      const token = await AsyncStorage.getItem('authToken');
      const userData = await AsyncStorage.getItem('userData');
      const onboardingComplete = await AsyncStorage.getItem('onboardingComplete');

      if (token && userData) {
        const user = JSON.parse(userData);
        
        // Set API token
        apiService.setAuthToken(token);
        
        // Verify token is still valid
        try {
          const response = await apiService.get('/auth/me');
          if (response.success) {
            dispatch({
              type: AuthActionTypes.LOGIN_SUCCESS,
              payload: { user: response.data.user, token },
            });
            
            dispatch({
              type: AuthActionTypes.SET_ONBOARDING_COMPLETE,
              payload: onboardingComplete === 'true',
            });
          } else {
            // Token is invalid, clear storage
            await clearAuthData();
          }
        } catch (error) {
          // Token verification failed, clear storage
          await clearAuthData();
        }
      } else {
        dispatch({ type: AuthActionTypes.SET_LOADING, payload: false });
      }
    } catch (error) {
      console.error('Error checking auth state:', error);
      dispatch({ type: AuthActionTypes.SET_LOADING, payload: false });
    }
  };

  const clearAuthData = async () => {
    await AsyncStorage.multiRemove(['authToken', 'userData', 'pushToken']);
    apiService.clearAuthToken();
    dispatch({ type: AuthActionTypes.LOGOUT });
  };

  // Login function
  const login = async (email, password, deviceToken) => {
    try {
      dispatch({ type: AuthActionTypes.SET_LOADING, payload: true });
      dispatch({ type: AuthActionTypes.CLEAR_ERROR });

      const response = await apiService.post('/auth/login', {
        email,
        password,
        deviceToken,
        platform: 'mobile',
      });

      if (response.success) {
        const { user, token } = response.data;
        
        // Store auth data
        await AsyncStorage.setItem('authToken', token);
        await AsyncStorage.setItem('userData', JSON.stringify(user));
        
        // Set API token
        apiService.setAuthToken(token);
        
        dispatch({
          type: AuthActionTypes.LOGIN_SUCCESS,
          payload: { user, token },
        });

        return { success: true };
      } else {
        dispatch({
          type: AuthActionTypes.SET_ERROR,
          payload: response.message || 'Login failed',
        });
        return { success: false, error: response.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Network error. Please try again.';
      dispatch({
        type: AuthActionTypes.SET_ERROR,
        payload: errorMessage,
      });
      return { success: false, error: errorMessage };
    }
  };

  // Register function
  const register = async (userData, deviceToken) => {
    try {
      dispatch({ type: AuthActionTypes.SET_LOADING, payload: true });
      dispatch({ type: AuthActionTypes.CLEAR_ERROR });

      const response = await apiService.post('/auth/register', {
        ...userData,
        deviceToken,
        platform: 'mobile',
      });

      if (response.success) {
        const { user, token } = response.data;
        
        // Store auth data
        await AsyncStorage.setItem('authToken', token);
        await AsyncStorage.setItem('userData', JSON.stringify(user));
        
        // Set API token
        apiService.setAuthToken(token);
        
        dispatch({
          type: AuthActionTypes.LOGIN_SUCCESS,
          payload: { user, token },
        });

        return { success: true };
      } else {
        dispatch({
          type: AuthActionTypes.SET_ERROR,
          payload: response.message || 'Registration failed',
        });
        return { success: false, error: response.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Network error. Please try again.';
      dispatch({
        type: AuthActionTypes.SET_ERROR,
        payload: errorMessage,
      });
      return { success: false, error: errorMessage };
    }
  };

  // Logout function
  const logout = async () => {
    try {
      // Get device token before logout
      const pushToken = await AsyncStorage.getItem('pushToken');
      
      // Notify server about logout
      if (pushToken) {
        await apiService.post('/auth/logout', { deviceToken: pushToken });
      }
    } catch (error) {
      console.error('Error during logout:', error);
    } finally {
      await clearAuthData();
    }
  };

  // Update user profile
  const updateProfile = async (updates) => {
    try {
      dispatch({ type: AuthActionTypes.SET_LOADING, payload: true });
      dispatch({ type: AuthActionTypes.CLEAR_ERROR });

      const response = await apiService.put('/auth/profile', updates);

      if (response.success) {
        const updatedUser = response.data.user;
        
        // Update stored user data
        await AsyncStorage.setItem('userData', JSON.stringify(updatedUser));
        
        dispatch({
          type: AuthActionTypes.UPDATE_USER,
          payload: updatedUser,
        });

        dispatch({ type: AuthActionTypes.SET_LOADING, payload: false });
        return { success: true };
      } else {
        dispatch({
          type: AuthActionTypes.SET_ERROR,
          payload: response.message || 'Update failed',
        });
        return { success: false, error: response.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Network error. Please try again.';
      dispatch({
        type: AuthActionTypes.SET_ERROR,
        payload: errorMessage,
      });
      return { success: false, error: errorMessage };
    }
  };

  // Change password
  const changePassword = async (currentPassword, newPassword) => {
    try {
      dispatch({ type: AuthActionTypes.SET_LOADING, payload: true });
      dispatch({ type: AuthActionTypes.CLEAR_ERROR });

      const response = await apiService.put('/auth/change-password', {
        currentPassword,
        newPassword,
      });

      if (response.success) {
        dispatch({ type: AuthActionTypes.SET_LOADING, payload: false });
        return { success: true };
      } else {
        dispatch({
          type: AuthActionTypes.SET_ERROR,
          payload: response.message || 'Password change failed',
        });
        return { success: false, error: response.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Network error. Please try again.';
      dispatch({
        type: AuthActionTypes.SET_ERROR,
        payload: errorMessage,
      });
      return { success: false, error: errorMessage };
    }
  };

  // Google login
  const loginWithGoogle = async (googleToken, deviceToken) => {
    try {
      dispatch({ type: AuthActionTypes.SET_LOADING, payload: true });
      dispatch({ type: AuthActionTypes.CLEAR_ERROR });

      const response = await apiService.post('/auth/google', {
        googleToken,
        deviceToken,
        platform: 'mobile',
      });

      if (response.success) {
        const { user, token, isNewUser } = response.data;
        
        // Store auth data
        await AsyncStorage.setItem('authToken', token);
        await AsyncStorage.setItem('userData', JSON.stringify(user));
        
        // Set API token
        apiService.setAuthToken(token);
        
        dispatch({
          type: AuthActionTypes.LOGIN_SUCCESS,
          payload: { user, token },
        });

        return { success: true, isNewUser };
      } else {
        dispatch({
          type: AuthActionTypes.SET_ERROR,
          payload: response.message || 'Google login failed',
        });
        return { success: false, error: response.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Network error. Please try again.';
      dispatch({
        type: AuthActionTypes.SET_ERROR,
        payload: errorMessage,
      });
      return { success: false, error: errorMessage };
    }
  };

  // Complete onboarding
  const completeOnboarding = async () => {
    await AsyncStorage.setItem('onboardingComplete', 'true');
    dispatch({
      type: AuthActionTypes.SET_ONBOARDING_COMPLETE,
      payload: true,
    });
  };

  // Clear error
  const clearError = () => {
    dispatch({ type: AuthActionTypes.CLEAR_ERROR });
  };

  // Delete account
  const deleteAccount = async (password) => {
    try {
      dispatch({ type: AuthActionTypes.SET_LOADING, payload: true });
      
      const response = await apiService.delete('/auth/account', {
        data: { password },
      });

      if (response.success) {
        await clearAuthData();
        return { success: true };
      } else {
        dispatch({
          type: AuthActionTypes.SET_ERROR,
          payload: response.message || 'Account deletion failed',
        });
        return { success: false, error: response.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Network error. Please try again.';
      dispatch({
        type: AuthActionTypes.SET_ERROR,
        payload: errorMessage,
      });
      return { success: false, error: errorMessage };
    }
  };

  const value = {
    ...state,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    loginWithGoogle,
    completeOnboarding,
    clearError,
    deleteAccount,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
