const mongoose = require('mongoose');

// Notification template schema for reusable notification templates
const notificationTemplateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  type: {
    type: String,
    enum: [
      'workout_reminder', 'diet_reminder', 'water_reminder', 'weigh_in_reminder',
      'goal_deadline', 'achievement_earned', 'new_content', 'motivational_quote',
      'progress_update', 'trainer_message', 'community_update', 'subscription_expiry',
      'payment_reminder', 'welcome', 'onboarding', 'habit_reminder', 'sleep_reminder',
      'supplement_reminder', 'meal_prep_reminder', 'workout_plan_complete',
      'diet_plan_update', 'measurement_reminder', 'custom'
    ],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  body: {
    type: String,
    required: true
  },
  icon: String,
  image: String, // Cloudinary URL
  sound: {
    type: String,
    enum: ['default', 'gentle', 'energetic', 'calm', 'custom'],
    default: 'default'
  },
  priority: {
    type: String,
    enum: ['low', 'normal', 'high'],
    default: 'normal'
  },
  category: {
    type: String,
    enum: ['reminder', 'achievement', 'update', 'social', 'system', 'marketing'],
    required: true
  },
  
  // Action buttons
  actions: [{
    id: String,
    title: String,
    action: String, // deep link or action type
    icon: String
  }],
  
  // Personalization variables
  variables: [String], // e.g., ['userName', 'goalName', 'streakCount']
  
  // Scheduling options
  defaultSchedule: {
    frequency: {
      type: String,
      enum: ['once', 'daily', 'weekly', 'monthly', 'custom']
    },
    time: String, // HH:mm format
    daysOfWeek: [Number], // 0-6 (Sunday-Saturday)
    timezone: String
  },
  
  // Targeting criteria
  targetAudience: {
    subscriptionTypes: [String],
    fitnessGoals: [String],
    activityLevels: [String],
    userRoles: [String]
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Individual notification schema
const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  template: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'NotificationTemplate'
  },
  
  type: {
    type: String,
    enum: [
      'workout_reminder', 'diet_reminder', 'water_reminder', 'weigh_in_reminder',
      'goal_deadline', 'achievement_earned', 'new_content', 'motivational_quote',
      'progress_update', 'trainer_message', 'community_update', 'subscription_expiry',
      'payment_reminder', 'welcome', 'onboarding', 'habit_reminder', 'sleep_reminder',
      'supplement_reminder', 'meal_prep_reminder', 'workout_plan_complete',
      'diet_plan_update', 'measurement_reminder', 'custom'
    ],
    required: true
  },
  
  title: {
    type: String,
    required: true
  },
  body: {
    type: String,
    required: true
  },
  icon: String,
  image: String, // Cloudinary URL
  
  // Push notification specific
  sound: {
    type: String,
    enum: ['default', 'gentle', 'energetic', 'calm', 'custom'],
    default: 'default'
  },
  badge: Number,
  priority: {
    type: String,
    enum: ['low', 'normal', 'high'],
    default: 'normal'
  },
  
  // Action buttons
  actions: [{
    id: String,
    title: String,
    action: String, // deep link or action type
    icon: String
  }],
  
  // Data payload for app to handle
  data: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  
  // Delivery settings
  channels: [{
    type: String,
    enum: ['push', 'in_app', 'email', 'sms'],
    default: 'push'
  }],
  
  // Scheduling
  scheduledFor: Date,
  timezone: String,
  
  // Delivery status
  status: {
    type: String,
    enum: ['pending', 'scheduled', 'sent', 'delivered', 'failed', 'cancelled'],
    default: 'pending'
  },
  
  // Delivery tracking
  delivery: {
    sentAt: Date,
    deliveredAt: Date,
    failureReason: String,
    retryCount: { type: Number, default: 0 },
    maxRetries: { type: Number, default: 3 }
  },
  
  // User interaction tracking
  interaction: {
    isRead: { type: Boolean, default: false },
    readAt: Date,
    isClicked: { type: Boolean, default: false },
    clickedAt: Date,
    clickedAction: String,
    isDismissed: { type: Boolean, default: false },
    dismissedAt: Date
  },
  
  // Analytics
  analytics: {
    deviceType: String,
    platform: String,
    appVersion: String,
    location: {
      country: String,
      city: String
    }
  },
  
  // Related entities
  relatedWorkout: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WorkoutPlan'
  },
  relatedGoal: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Goal'
  },
  relatedAchievement: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Achievement'
  },
  
  // Expiry
  expiresAt: Date,
  
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Notification preferences schema
const notificationPreferencesSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  
  // Global settings
  globalSettings: {
    pushNotifications: { type: Boolean, default: true },
    emailNotifications: { type: Boolean, default: true },
    smsNotifications: { type: Boolean, default: false },
    inAppNotifications: { type: Boolean, default: true }
  },
  
  // Specific notification types
  preferences: {
    workoutReminders: {
      enabled: { type: Boolean, default: true },
      time: String, // HH:mm format
      daysOfWeek: [Number], // 0-6 (Sunday-Saturday)
      advance: Number // minutes before workout
    },
    dietReminders: {
      enabled: { type: Boolean, default: true },
      mealTimes: {
        breakfast: String,
        lunch: String,
        dinner: String,
        snacks: [String]
      }
    },
    waterReminders: {
      enabled: { type: Boolean, default: true },
      interval: Number, // minutes between reminders
      startTime: String,
      endTime: String
    },
    progressUpdates: {
      enabled: { type: Boolean, default: true },
      frequency: {
        type: String,
        enum: ['daily', 'weekly', 'monthly'],
        default: 'weekly'
      }
    },
    achievements: {
      enabled: { type: Boolean, default: true },
      shareAutomatically: { type: Boolean, default: false }
    },
    goalDeadlines: {
      enabled: { type: Boolean, default: true },
      advanceWarning: Number // days before deadline
    },
    newContent: {
      enabled: { type: Boolean, default: true },
      contentTypes: [String] // e.g., ['workouts', 'recipes', 'articles']
    },
    motivationalQuotes: {
      enabled: { type: Boolean, default: true },
      frequency: {
        type: String,
        enum: ['daily', 'weekly', 'never'],
        default: 'daily'
      },
      time: String
    },
    trainerMessages: {
      enabled: { type: Boolean, default: true },
      priority: {
        type: String,
        enum: ['all', 'high_only'],
        default: 'all'
      }
    },
    habitReminders: {
      enabled: { type: Boolean, default: true },
      customReminders: [{
        habitId: mongoose.Schema.Types.ObjectId,
        time: String,
        enabled: Boolean
      }]
    },
    sleepReminders: {
      enabled: { type: Boolean, default: false },
      bedtime: String,
      wakeupTime: String
    },
    supplementReminders: {
      enabled: { type: Boolean, default: false },
      supplements: [{
        name: String,
        times: [String], // array of times
        enabled: Boolean
      }]
    }
  },
  
  // Quiet hours
  quietHours: {
    enabled: { type: Boolean, default: false },
    startTime: String, // HH:mm
    endTime: String // HH:mm
  },
  
  // Timezone
  timezone: {
    type: String,
    default: 'UTC'
  }
}, {
  timestamps: true
});

// Notification analytics schema
const notificationAnalyticsSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true
  },
  period: {
    type: String,
    enum: ['daily', 'weekly', 'monthly'],
    required: true
  },
  
  // Overall stats
  totalSent: { type: Number, default: 0 },
  totalDelivered: { type: Number, default: 0 },
  totalRead: { type: Number, default: 0 },
  totalClicked: { type: Number, default: 0 },
  totalFailed: { type: Number, default: 0 },
  
  // By notification type
  byType: [{
    type: String,
    sent: Number,
    delivered: Number,
    read: Number,
    clicked: Number,
    failed: Number
  }],
  
  // By channel
  byChannel: [{
    channel: String,
    sent: Number,
    delivered: Number,
    read: Number,
    clicked: Number,
    failed: Number
  }],
  
  // Performance metrics
  deliveryRate: Number, // percentage
  openRate: Number, // percentage
  clickThroughRate: Number, // percentage
  
  // Best performing
  bestPerformingType: String,
  bestPerformingTime: String,
  
  // User engagement
  activeUsers: Number,
  optOutRate: Number,
  
  // Device/Platform breakdown
  platforms: [{
    platform: String,
    sent: Number,
    delivered: Number,
    engagement: Number
  }]
}, {
  timestamps: true
});

// Indexes for better performance
notificationTemplateSchema.index({ type: 1, isActive: 1 });
notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ status: 1, scheduledFor: 1 });
notificationSchema.index({ type: 1, status: 1 });
notificationPreferencesSchema.index({ user: 1 });
notificationAnalyticsSchema.index({ date: -1, period: 1 });

// Create models
const NotificationTemplate = mongoose.model('NotificationTemplate', notificationTemplateSchema);
const Notification = mongoose.model('Notification', notificationSchema);
const NotificationPreferences = mongoose.model('NotificationPreferences', notificationPreferencesSchema);
const NotificationAnalytics = mongoose.model('NotificationAnalytics', notificationAnalyticsSchema);

module.exports = {
  NotificationTemplate,
  Notification,
  NotificationPreferences,
  NotificationAnalytics
};
