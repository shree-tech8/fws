import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// API Configuration
const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3000/api'  // Development
  : 'https://your-production-api.com/api';  // Production

const API_TIMEOUT = 10000; // 10 seconds

class ApiService {
  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      timeout: API_TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  setupInterceptors() {
    // Request interceptor
    this.api.interceptors.request.use(
      (config) => {
        // Log requests in development
        if (__DEV__) {
          console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
        }
        return config;
      },
      (error) => {
        console.error('API Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.api.interceptors.response.use(
      (response) => {
        // Log responses in development
        if (__DEV__) {
          console.log(`API Response: ${response.status} ${response.config.url}`);
        }
        return response.data;
      },
      async (error) => {
        console.error('API Response Error:', error);

        // Handle token expiration
        if (error.response?.status === 401) {
          const originalRequest = error.config;
          
          if (!originalRequest._retry) {
            originalRequest._retry = true;
            
            // Clear auth data and redirect to login
            await this.clearAuthData();
            // You might want to emit an event here to handle logout globally
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // Set authentication token
  setAuthToken(token) {
    if (token) {
      this.api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete this.api.defaults.headers.common['Authorization'];
    }
  }

  // Clear authentication token
  clearAuthToken() {
    delete this.api.defaults.headers.common['Authorization'];
  }

  // Clear auth data from storage
  async clearAuthData() {
    try {
      await AsyncStorage.multiRemove(['authToken', 'userData']);
      this.clearAuthToken();
    } catch (error) {
      console.error('Error clearing auth data:', error);
    }
  }

  // Generic HTTP methods
  async get(url, config = {}) {
    try {
      return await this.api.get(url, config);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async post(url, data = {}, config = {}) {
    try {
      return await this.api.post(url, data, config);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async put(url, data = {}, config = {}) {
    try {
      return await this.api.put(url, data, config);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async patch(url, data = {}, config = {}) {
    try {
      return await this.api.patch(url, data, config);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async delete(url, config = {}) {
    try {
      return await this.api.delete(url, config);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Handle API errors
  handleError(error) {
    if (error.response) {
      // Server responded with error status
      return {
        success: false,
        message: error.response.data?.message || 'Server error occurred',
        status: error.response.status,
        data: error.response.data,
      };
    } else if (error.request) {
      // Network error
      return {
        success: false,
        message: 'Network error. Please check your connection.',
        status: 0,
      };
    } else {
      // Other error
      return {
        success: false,
        message: error.message || 'An unexpected error occurred',
        status: -1,
      };
    }
  }

  // Upload file with progress
  async uploadFile(url, file, progressCallback) {
    try {
      const formData = new FormData();
      formData.append('file', {
        uri: file.uri,
        type: file.type || 'image/jpeg',
        name: file.fileName || 'image.jpg',
      });

      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (progressCallback) {
            const progress = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            progressCallback(progress);
          }
        },
      };

      return await this.api.post(url, formData, config);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // API Endpoints
  
  // Auth endpoints
  auth = {
    login: (data) => this.post('/auth/login', data),
    register: (data) => this.post('/auth/register', data),
    googleLogin: (data) => this.post('/auth/google', data),
    logout: (data) => this.post('/auth/logout', data),
    getProfile: () => this.get('/auth/me'),
    updateProfile: (data) => this.put('/auth/profile', data),
    changePassword: (data) => this.put('/auth/change-password', data),
    deleteAccount: (data) => this.delete('/auth/account', { data }),
    verifyEmail: () => this.post('/auth/verify-email'),
  };

  // User endpoints
  users = {
    getProfile: (userId) => this.get(`/users/profile/${userId || ''}`),
    getDashboard: () => this.get('/users/dashboard'),
    searchUsers: (params) => this.get('/users/search', { params }),
    assignTrainer: (userId, trainerId) => this.put(`/users/${userId}/assign-trainer`, { trainerId }),
    removeTrainer: (userId) => this.put(`/users/${userId}/remove-trainer`),
    getClients: (params) => this.get('/users/clients', { params }),
    updateSubscription: (data) => this.put('/users/subscription', data),
    getStats: () => this.get('/users/stats'),
    updateStatus: (userId, isActive) => this.put(`/users/${userId}/status`, { isActive }),
  };

  // Diet endpoints
  diet = {
    getFoodItems: (params) => this.get('/diet/food-items', { params }),
    createFoodItem: (data) => this.post('/diet/food-items', data),
    getRecipes: (params) => this.get('/diet/recipes', { params }),
    createRecipe: (data) => this.post('/diet/recipes', data),
    getMealPlans: (params) => this.get('/diet/meal-plans', { params }),
    createMealPlan: (data) => this.post('/diet/meal-plans', data),
    getFoodLog: (params) => this.get('/diet/food-log', { params }),
    logFood: (data) => this.post('/diet/food-log', data),
    updateWaterIntake: (logId, amount) => this.put(`/diet/food-log/${logId}/water`, { amount }),
  };

  // Workout endpoints
  workouts = {
    getExercises: (params) => this.get('/workouts/exercises', { params }),
    getExercise: (id) => this.get(`/workouts/exercises/${id}`),
    createExercise: (data) => this.post('/workouts/exercises', data),
    getWorkoutPlans: (params) => this.get('/workouts/plans', { params }),
    getWorkoutPlan: (id) => this.get(`/workouts/plans/${id}`),
    createWorkoutPlan: (data) => this.post('/workouts/plans', data),
    assignWorkoutPlan: (planId, userId) => this.post(`/workouts/plans/${planId}/assign`, { userId }),
    getWorkoutSessions: (params) => this.get('/workouts/sessions', { params }),
    startWorkoutSession: (data) => this.post('/workouts/sessions', data),
    addSetToExercise: (sessionId, exerciseIndex, data) => 
      this.put(`/workouts/sessions/${sessionId}/exercises/${exerciseIndex}/sets`, data),
    completeWorkoutSession: (sessionId, data) => 
      this.put(`/workouts/sessions/${sessionId}/complete`, data),
    getCategories: () => this.get('/workouts/categories'),
  };

  // Progress endpoints
  progress = {
    getMeasurements: (params) => this.get('/progress/measurements', { params }),
    addMeasurement: (data) => this.post('/progress/measurements', data),
    getGoals: (params) => this.get('/progress/goals', { params }),
    createGoal: (data) => this.post('/progress/goals', data),
    updateGoal: (goalId, data) => this.put(`/progress/goals/${goalId}`, data),
    getAchievements: (params) => this.get('/progress/achievements', { params }),
    getProgressSummary: (params) => this.get('/progress/summary', { params }),
    getHabits: (params) => this.get('/progress/habits', { params }),
    createHabit: (data) => this.post('/progress/habits', data),
    logHabit: (habitId, data) => this.post(`/progress/habits/${habitId}/log`, data),
  };

  // Notification endpoints
  notifications = {
    getNotifications: (params) => this.get('/notifications', { params }),
    markAsRead: (notificationId) => this.put(`/notifications/${notificationId}/read`),
    markAllAsRead: () => this.put('/notifications/read-all'),
    getPreferences: () => this.get('/notifications/preferences'),
    updatePreferences: (data) => this.put('/notifications/preferences', data),
    sendNotification: (data) => this.post('/notifications/send', data),
    getTemplates: (params) => this.get('/notifications/templates', { params }),
    sendUsingTemplate: (templateId, data) => 
      this.post(`/notifications/template/${templateId}/send`, data),
  };

  // Chatbot endpoints
  chatbot = {
    sendMessage: (data) => this.post('/chatbot/chat', data),
    getConversations: (params) => this.get('/chatbot/conversations', { params }),
    getConversation: (sessionId) => this.get(`/chatbot/conversations/${sessionId}`),
    getFAQs: (params) => this.get('/chatbot/faqs', { params }),
    provideFeedback: (faqId, helpful) => this.post(`/chatbot/faqs/${faqId}/feedback`, { helpful }),
    escalateToTrainer: (data) => this.post('/chatbot/escalate', data),
    getQuickReplies: (params) => this.get('/chatbot/quick-replies', { params }),
  };

  // Tracker endpoints
  tracker = {
    logWater: (data) => this.post('/tracker/water', data),
    getWaterLogs: (params) => this.get('/tracker/water', { params }),
    logSleep: (data) => this.post('/tracker/sleep', data),
    getSleepLogs: (params) => this.get('/tracker/sleep', { params }),
    logMood: (data) => this.post('/tracker/mood', data),
    getMoodLogs: (params) => this.get('/tracker/mood', { params }),
    getTrackerSummary: (params) => this.get('/tracker/summary', { params }),
  };

  // Admin endpoints
  admin = {
    getDashboard: () => this.get('/admin/dashboard'),
    getUsers: (params) => this.get('/admin/users', { params }),
    updateUserSubscription: (userId, data) => this.post(`/admin/users/${userId}/subscription`, data),
    approveContent: (data) => this.post('/admin/content/approve', data),
    getAnalytics: (params) => this.get('/admin/analytics', { params }),
    sendBroadcast: (data) => this.post('/admin/broadcast', data),
  };
}

// Create and export a singleton instance
export const apiService = new ApiService();

// Export for use in other files
export default apiService;
