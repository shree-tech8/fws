const mongoose = require('mongoose');

// Body measurements schema
const measurementSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  weight: {
    value: { type: Number, required: true },
    unit: { type: String, enum: ['kg', 'lbs'], default: 'kg' }
  },
  bodyFatPercentage: Number,
  muscleMassPercentage: Number,
  bodyWaterPercentage: Number,
  boneMass: {
    value: Number,
    unit: { type: String, enum: ['kg', 'lbs'], default: 'kg' }
  },
  visceralFatLevel: Number,
  basalMetabolicRate: Number, // calories per day
  
  // Circumference measurements (in cm or inches)
  measurements: {
    neck: Number,
    chest: Number,
    waist: Number,
    hips: Number,
    bicep: {
      left: Number,
      right: Number
    },
    forearm: {
      left: Number,
      right: Number
    },
    thigh: {
      left: Number,
      right: Number
    },
    calf: {
      left: Number,
      right: Number
    },
    shoulders: Number,
    unit: { type: String, enum: ['cm', 'inches'], default: 'cm' }
  },
  
  // Progress photos
  photos: {
    front: String, // Cloudinary URL
    side: String, // Cloudinary URL
    back: String, // Cloudinary URL
    additional: [String] // Additional photo URLs
  },
  
  // Subjective measures
  energyLevel: {
    type: Number,
    min: 1,
    max: 10
  },
  sleepQuality: {
    type: Number,
    min: 1,
    max: 10
  },
  stressLevel: {
    type: Number,
    min: 1,
    max: 10
  },
  motivation: {
    type: Number,
    min: 1,
    max: 10
  },
  overallWellbeing: {
    type: Number,
    min: 1,
    max: 10
  },
  
  // Notes and observations
  notes: String,
  mood: {
    type: String,
    enum: ['excellent', 'good', 'okay', 'tired', 'stressed', 'unmotivated', 'sick']
  },
  
  // Method of measurement
  measurementMethod: {
    type: String,
    enum: ['manual', 'smart_scale', 'body_scan', 'trainer_measured'],
    default: 'manual'
  },
  
  // Verification
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' // Trainer who verified the measurements
  },
  
  isVerified: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Fitness goals schema
const goalSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: [
      'weight_loss', 'weight_gain', 'muscle_gain', 'fat_loss', 'strength_increase',
      'endurance_improvement', 'flexibility_improvement', 'body_composition',
      'measurement_reduction', 'measurement_increase', 'habit_formation',
      'workout_consistency', 'diet_adherence', 'water_intake', 'sleep_improvement',
      'stress_reduction', 'custom'
    ],
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  category: {
    type: String,
    enum: ['physical', 'mental', 'lifestyle', 'performance'],
    required: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  
  // Target values
  startValue: {
    value: Number,
    unit: String,
    date: { type: Date, default: Date.now }
  },
  targetValue: {
    value: { type: Number, required: true },
    unit: String,
    targetDate: { type: Date, required: true }
  },
  currentValue: {
    value: Number,
    unit: String,
    lastUpdated: Date
  },
  
  // Timeline
  startDate: {
    type: Date,
    default: Date.now
  },
  targetDate: {
    type: Date,
    required: true
  },
  completedDate: Date,
  
  // Progress tracking
  milestones: [{
    title: String,
    description: String,
    targetValue: Number,
    targetDate: Date,
    completedDate: Date,
    isCompleted: { type: Boolean, default: false },
    reward: String
  }],
  
  // Status
  status: {
    type: String,
    enum: ['active', 'paused', 'completed', 'cancelled', 'overdue'],
    default: 'active'
  },
  progressPercentage: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  
  // Reminders and tracking
  reminderFrequency: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'custom'],
    default: 'weekly'
  },
  lastReminderSent: Date,
  trackingMethod: {
    type: String,
    enum: ['manual', 'automatic', 'wearable', 'app_integration'],
    default: 'manual'
  },
  
  // Motivation
  whyImportant: String,
  visualReminder: String, // Image URL
  rewards: [String],
  
  // Notes and updates
  notes: String,
  updates: [{
    date: { type: Date, default: Date.now },
    value: Number,
    note: String,
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  
  // Assignment
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' // Trainer who assigned this goal
  },
  
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Achievement schema
const achievementSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: [
      'first_workout', 'week_streak', 'month_streak', 'weight_milestone',
      'strength_milestone', 'endurance_milestone', 'consistency_badge',
      'goal_completion', 'measurement_achievement', 'habit_formation',
      'diet_adherence', 'water_goal', 'sleep_goal', 'custom'
    ],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['workout', 'diet', 'measurement', 'consistency', 'milestone', 'habit'],
    required: true
  },
  level: {
    type: String,
    enum: ['bronze', 'silver', 'gold', 'platinum', 'diamond'],
    default: 'bronze'
  },
  points: {
    type: Number,
    default: 0
  },
  icon: String, // Icon name or URL
  badge: String, // Badge image URL
  
  // Achievement criteria
  criteria: {
    metric: String, // e.g., 'workout_count', 'weight_loss', 'consistency_days'
    value: Number,
    timeframe: String, // e.g., 'weekly', 'monthly', 'all_time'
    condition: String // e.g., 'greater_than', 'equals', 'less_than'
  },
  
  // Achievement data
  achievedDate: {
    type: Date,
    default: Date.now
  },
  achievedValue: Number,
  relatedGoal: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Goal'
  },
  relatedWorkout: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WorkoutSession'
  },
  
  // Visibility and sharing
  isPublic: {
    type: Boolean,
    default: true
  },
  isShared: {
    type: Boolean,
    default: false
  },
  sharedAt: Date,
  
  // Verification
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  isVerified: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Weekly/Monthly progress summary schema
const progressSummarySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  period: {
    type: String,
    enum: ['weekly', 'monthly', 'quarterly', 'yearly'],
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  
  // Workout summary
  workoutStats: {
    totalSessions: { type: Number, default: 0 },
    totalDuration: { type: Number, default: 0 }, // in minutes
    totalCaloriesBurned: { type: Number, default: 0 },
    averageSessionDuration: Number,
    consistencyPercentage: Number,
    favoriteCategory: String,
    strengthGains: Number,
    enduranceImprovement: Number,
    flexibilityImprovement: Number
  },
  
  // Diet summary
  dietStats: {
    avgDailyCalories: Number,
    avgProtein: Number,
    avgCarbs: Number,
    avgFat: Number,
    adherencePercentage: Number,
    avgWaterIntake: Number,
    mealLoggingConsistency: Number
  },
  
  // Measurement changes
  measurementChanges: {
    weightChange: {
      value: Number,
      unit: String,
      percentage: Number
    },
    bodyFatChange: Number,
    muscleMassChange: Number,
    measurementChanges: {
      chest: Number,
      waist: Number,
      hips: Number,
      bicep: Number,
      thigh: Number
    }
  },
  
  // Goal progress
  goalProgress: {
    totalGoals: Number,
    completedGoals: Number,
    activeGoals: Number,
    overallProgressPercentage: Number
  },
  
  // Achievements earned
  achievementsEarned: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Achievement'
  }],
  
  // Overall metrics
  overallScore: Number, // 0-100
  improvements: [String],
  challenges: [String],
  recommendations: [String],
  
  // Auto-generated insights
  insights: {
    topPerformingArea: String,
    areaForImprovement: String,
    trendAnalysis: String,
    motivationalMessage: String,
    nextPeriodFocus: [String]
  },
  
  // Trainer notes
  trainerNotes: String,
  trainerRating: {
    type: Number,
    min: 1,
    max: 5
  }
}, {
  timestamps: true
});

// Habit tracking schema
const habitTrackingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  habitType: {
    type: String,
    enum: [
      'workout', 'meditation', 'water_intake', 'sleep', 'nutrition',
      'supplements', 'stretching', 'cardio', 'strength_training',
      'meal_prep', 'weight_tracking', 'mood_tracking', 'gratitude',
      'steps', 'reading', 'custom'
    ],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: String,
  targetFrequency: {
    type: String,
    enum: ['daily', 'weekly', 'monthly'],
    required: true
  },
  targetValue: {
    value: Number,
    unit: String
  },
  
  // Tracking data
  logs: [{
    date: { type: Date, required: true },
    completed: { type: Boolean, default: false },
    value: Number, // actual value achieved
    notes: String,
    mood: {
      type: String,
      enum: ['excellent', 'good', 'okay', 'poor', 'terrible']
    }
  }],
  
  // Streak tracking
  currentStreak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 },
  totalCompletions: { type: Number, default: 0 },
  
  // Settings
  reminderTime: String, // HH:mm format
  isReminderEnabled: { type: Boolean, default: true },
  
  // Status
  isActive: {
    type: Boolean,
    default: true
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: Date
}, {
  timestamps: true
});

// Indexes for better performance
measurementSchema.index({ user: 1, date: -1 });
goalSchema.index({ user: 1, status: 1 });
goalSchema.index({ targetDate: 1, status: 1 });
achievementSchema.index({ user: 1, achievedDate: -1 });
progressSummarySchema.index({ user: 1, period: 1, startDate: -1 });
habitTrackingSchema.index({ user: 1, habitType: 1 });

// Create models
const Measurement = mongoose.model('Measurement', measurementSchema);
const Goal = mongoose.model('Goal', goalSchema);
const Achievement = mongoose.model('Achievement', achievementSchema);
const ProgressSummary = mongoose.model('ProgressSummary', progressSummarySchema);
const HabitTracking = mongoose.model('HabitTracking', habitTrackingSchema);

module.exports = {
  Measurement,
  Goal,
  Achievement,
  ProgressSummary,
  HabitTracking
};
