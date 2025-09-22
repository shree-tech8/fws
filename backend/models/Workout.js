const mongoose = require('mongoose');

// Exercise schema for individual exercises
const exerciseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    enum: [
      'bodybuilding', 'fat_loss', 'yoga', 'pranayama', 'breathing_exercises',
      'cardio', 'strength_training', 'flexibility', 'balance', 'core',
      'warm_up', 'cool_down', 'stretching', 'rehabilitation'
    ],
    required: true
  },
  subCategory: {
    type: String,
    enum: [
      'chest', 'back', 'shoulders', 'biceps', 'triceps', 'legs', 'glutes',
      'abs', 'core', 'full_body', 'upper_body', 'lower_body',
      'hatha_yoga', 'vinyasa_yoga', 'ashtanga_yoga', 'yin_yoga',
      'pranayama_basic', 'pranayama_advanced', 'meditation',
      'hiit', 'liss', 'tabata', 'circuit'
    ]
  },
  muscleGroups: [{
    type: String,
    enum: [
      'chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms',
      'abs', 'obliques', 'lower_back', 'quadriceps', 'hamstrings',
      'calves', 'glutes', 'hip_flexors', 'adductors', 'abductors',
      'traps', 'rhomboids', 'lats', 'delts', 'full_body'
    ]
  }],
  equipment: [{
    type: String,
    enum: [
      'none', 'dumbbells', 'barbell', 'resistance_bands', 'kettlebell',
      'cable_machine', 'pull_up_bar', 'bench', 'yoga_mat', 'yoga_blocks',
      'yoga_strap', 'meditation_cushion', 'treadmill', 'stationary_bike',
      'elliptical', 'rowing_machine', 'smith_machine', 'leg_press',
      'lat_pulldown', 'chest_press', 'leg_extension', 'leg_curl',
      'calf_raise_machine', 'ab_wheel', 'medicine_ball', 'stability_ball',
      'foam_roller', 'suspension_trainer', 'battle_ropes'
    ]
  }],
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'expert'],
    required: true
  },
  type: {
    type: String,
    enum: ['strength', 'cardio', 'flexibility', 'balance', 'endurance', 'power', 'agility'],
    required: true
  },
  environment: {
    type: String,
    enum: ['home', 'gym', 'outdoor', 'indoor', 'anywhere'],
    required: true
  },
  
  // Exercise Instructions
  instructions: [{
    step: { type: Number, required: true },
    instruction: { type: String, required: true },
    image: String, // Cloudinary URL
    videoTimestamp: Number // for video exercises, timestamp in seconds
  }],
  
  // Default Sets and Reps (can be overridden in workout plans)
  defaultSets: {
    type: Number,
    min: 1,
    max: 10
  },
  defaultReps: {
    type: Number,
    min: 1,
    max: 100
  },
  defaultDuration: Number, // in seconds for time-based exercises
  defaultRestTime: Number, // in seconds
  
  // Media
  images: [String], // Cloudinary URLs
  videos: [{
    url: String, // Cloudinary video URL
    title: String,
    duration: Number, // in seconds
    quality: {
      type: String,
      enum: ['720p', '1080p', '4k'],
      default: '1080p'
    }
  }],
  
  // Exercise Tips and Safety
  tips: [String],
  commonMistakes: [String],
  safetyPrecautions: [String],
  modifications: [String], // easier/harder variations
  
  // Calories burned (per minute estimates)
  caloriesBurnedPerMinute: {
    light: Number, // for light intensity
    moderate: Number, // for moderate intensity
    vigorous: Number // for vigorous intensity
  },
  
  // Ratings and Reviews
  rating: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count: { type: Number, default: 0 }
  },
  
  // Tags for better searchability
  tags: [String],
  
  // Status
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Creator
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Workout plan schema
const workoutPlanSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    enum: [
      'bodybuilding', 'fat_loss', 'yoga', 'pranayama', 'breathing_exercises',
      'cardio', 'strength_training', 'flexibility', 'endurance',
      'home_workout', 'gym_workout', 'outdoor_workout'
    ],
    required: true
  },
  level: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'expert'],
    required: true
  },
  duration: {
    weeks: { type: Number, required: true },
    daysPerWeek: { type: Number, required: true, min: 1, max: 7 }
  },
  fitnessGoals: [{
    type: String,
    enum: ['fat_loss', 'muscle_gain', 'strength', 'endurance', 'flexibility', 'balance', 'general_fitness']
  }],
  environment: {
    type: String,
    enum: ['home', 'gym', 'outdoor', 'indoor', 'anywhere'],
    required: true
  },
  equipmentRequired: [{
    type: String,
    enum: [
      'none', 'dumbbells', 'barbell', 'resistance_bands', 'kettlebell',
      'cable_machine', 'pull_up_bar', 'bench', 'yoga_mat', 'yoga_blocks',
      'yoga_strap', 'meditation_cushion', 'treadmill', 'stationary_bike',
      'elliptical', 'rowing_machine', 'smith_machine', 'leg_press',
      'lat_pulldown', 'chest_press', 'leg_extension', 'leg_curl',
      'calf_raise_machine', 'ab_wheel', 'medicine_ball', 'stability_ball',
      'foam_roller', 'suspension_trainer', 'battle_ropes'
    ]
  }],
  
  // Weekly structure
  weeks: [{
    weekNumber: { type: Number, required: true },
    description: String,
    workouts: [{
      day: { type: Number, required: true, min: 1, max: 7 }, // 1 = Monday, 7 = Sunday
      name: String,
      type: {
        type: String,
        enum: ['workout', 'rest', 'active_recovery', 'cardio_only', 'flexibility_only']
      },
      estimatedDuration: Number, // in minutes
      warmUp: {
        exercises: [{
          exercise: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Exercise'
          },
          sets: Number,
          reps: Number,
          duration: Number, // in seconds
          restTime: Number, // in seconds
          notes: String
        }],
        totalDuration: Number // in minutes
      },
      mainWorkout: {
        exercises: [{
          exercise: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Exercise'
          },
          sets: Number,
          reps: Number,
          duration: Number, // in seconds
          weight: String, // e.g., "bodyweight", "15kg", "moderate"
          intensity: {
            type: String,
            enum: ['low', 'moderate', 'high', 'maximum']
          },
          restTime: Number, // in seconds between sets
          rpe: Number, // Rate of Perceived Exertion (1-10)
          notes: String,
          supersetWith: mongoose.Schema.Types.ObjectId, // reference to another exercise in same workout
          isDropset: Boolean,
          isAmrap: Boolean // As Many Reps As Possible
        }],
        totalDuration: Number // in minutes
      },
      coolDown: {
        exercises: [{
          exercise: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Exercise'
          },
          sets: Number,
          reps: Number,
          duration: Number, // in seconds
          restTime: Number, // in seconds
          notes: String
        }],
        totalDuration: Number // in minutes
      },
      totalCaloriesBurn: Number, // estimated
      notes: String
    }]
  }],
  
  // Plan Guidelines
  guidelines: [String],
  prerequisites: [String],
  progressionRules: [String],
  
  // Nutrition recommendations
  nutritionGuidelines: {
    preWorkout: [String],
    postWorkout: [String],
    hydration: [String],
    supplements: [String]
  },
  
  // Success Metrics
  expectedResults: [String],
  progressIndicators: [String],
  
  // Media
  thumbnail: String, // Cloudinary URL
  images: [String], // Cloudinary URLs
  videos: [{
    url: String, // Cloudinary video URL
    title: String,
    description: String,
    duration: Number // in seconds
  }],
  
  // Ratings and Statistics
  rating: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count: { type: Number, default: 0 }
  },
  completionStats: {
    totalUsers: { type: Number, default: 0 },
    completedUsers: { type: Number, default: 0 },
    averageCompletionTime: Number // in days
  },
  
  // Status and Visibility
  isActive: {
    type: Boolean,
    default: true
  },
  isPremium: {
    type: Boolean,
    default: false
  },
  
  // Assignment
  assignedUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  // Creator
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Tags
  tags: [String]
}, {
  timestamps: true
});

// User's workout session log
const workoutSessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  workoutPlan: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WorkoutPlan'
  },
  customWorkout: {
    name: String,
    description: String
  },
  date: {
    type: Date,
    required: true
  },
  startTime: Date,
  endTime: Date,
  duration: Number, // in minutes
  
  exercises: [{
    exercise: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exercise',
      required: true
    },
    plannedSets: Number,
    completedSets: [{
      setNumber: Number,
      reps: Number,
      weight: Number, // in kg
      duration: Number, // in seconds for time-based exercises
      restTime: Number, // in seconds
      rpe: Number, // Rate of Perceived Exertion (1-10)
      notes: String,
      completedAt: { type: Date, default: Date.now }
    }],
    skipped: {
      type: Boolean,
      default: false
    },
    skipReason: String,
    modifications: String,
    personalBest: Boolean
  }],
  
  // Session metrics
  totalVolume: Number, // total weight lifted (kg)
  totalReps: Number,
  totalSets: Number,
  caloriesBurned: Number,
  averageHeartRate: Number,
  maxHeartRate: Number,
  
  // Subjective measures
  energyLevelBefore: {
    type: Number,
    min: 1,
    max: 10
  },
  energyLevelAfter: {
    type: Number,
    min: 1,
    max: 10
  },
  workoutRating: {
    type: Number,
    min: 1,
    max: 5
  },
  difficultyRating: {
    type: Number,
    min: 1,
    max: 5
  },
  
  // Environment and conditions
  location: String,
  weather: String, // for outdoor workouts
  temperature: Number,
  
  // Notes and reflections
  notes: String,
  achievements: [String],
  challenges: [String],
  
  // Completion status
  status: {
    type: String,
    enum: ['planned', 'in_progress', 'completed', 'skipped', 'partially_completed'],
    default: 'planned'
  },
  completionPercentage: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes for better performance
exerciseSchema.index({ name: 'text', description: 'text' });
exerciseSchema.index({ category: 1, subCategory: 1 });
exerciseSchema.index({ difficulty: 1, type: 1 });
exerciseSchema.index({ environment: 1, equipment: 1 });
exerciseSchema.index({ 'rating.average': -1 });
exerciseSchema.index({ createdBy: 1 });

workoutPlanSchema.index({ name: 'text', description: 'text' });
workoutPlanSchema.index({ category: 1, level: 1 });
workoutPlanSchema.index({ environment: 1, equipmentRequired: 1 });
workoutPlanSchema.index({ fitnessGoals: 1 });
workoutPlanSchema.index({ 'rating.average': -1 });
workoutPlanSchema.index({ assignedUsers: 1 });
workoutPlanSchema.index({ createdBy: 1 });

workoutSessionSchema.index({ user: 1, date: -1 });
workoutSessionSchema.index({ workoutPlan: 1 });
workoutSessionSchema.index({ date: -1 });
workoutSessionSchema.index({ status: 1 });

// Create models
const Exercise = mongoose.model('Exercise', exerciseSchema);
const WorkoutPlan = mongoose.model('WorkoutPlan', workoutPlanSchema);
const WorkoutSession = mongoose.model('WorkoutSession', workoutSessionSchema);

module.exports = {
  Exercise,
  WorkoutPlan,
  WorkoutSession
};
