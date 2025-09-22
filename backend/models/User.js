const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Basic Authentication Info
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: function() {
      return !this.googleId && !this.appleId;
    },
    minlength: 6
  },
  
  // Social Login IDs
  googleId: String,
  appleId: String,
  
  // Basic Profile Information
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  dateOfBirth: {
    type: Date,
    required: true
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
    required: true
  },
  phoneNumber: {
    type: String,
    trim: true
  },
  profilePicture: {
    type: String, // Cloudinary URL
    default: null
  },
  
  // Physical Attributes
  height: {
    value: {
      type: Number,
      required: true
    },
    unit: {
      type: String,
      enum: ['cm', 'ft'],
      default: 'cm'
    }
  },
  currentWeight: {
    value: {
      type: Number,
      required: true
    },
    unit: {
      type: String,
      enum: ['kg', 'lbs'],
      default: 'kg'
    }
  },
  targetWeight: {
    value: {
      type: Number,
      required: true
    },
    unit: {
      type: String,
      enum: ['kg', 'lbs'],
      default: 'kg'
    }
  },
  
  // Fitness Goals and Preferences
  fitnessGoal: {
    type: String,
    enum: ['fat_loss', 'muscle_gain', 'maintenance', 'strength', 'endurance', 'flexibility'],
    required: true
  },
  activityLevel: {
    type: String,
    enum: ['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extremely_active'],
    required: true
  },
  dietaryPreference: {
    type: String,
    enum: ['vegetarian', 'non_vegetarian', 'vegan', 'pescatarian'],
    required: true
  },
  
  // Health Information
  medicalConditions: [{
    type: String
  }],
  allergies: [{
    type: String
  }],
  medications: [{
    name: String,
    dosage: String
  }],
  
  // App Preferences
  preferredWorkoutTime: {
    type: String,
    enum: ['morning', 'afternoon', 'evening', 'night']
  },
  workoutDuration: {
    type: Number, // in minutes
    default: 45
  },
  notificationSettings: {
    workoutReminders: {
      type: Boolean,
      default: true
    },
    dietReminders: {
      type: Boolean,
      default: true
    },
    progressUpdates: {
      type: Boolean,
      default: true
    },
    motivationalQuotes: {
      type: Boolean,
      default: true
    },
    newContent: {
      type: Boolean,
      default: true
    }
  },
  
  // App Settings
  units: {
    weight: {
      type: String,
      enum: ['kg', 'lbs'],
      default: 'kg'
    },
    height: {
      type: String,
      enum: ['cm', 'ft'],
      default: 'cm'
    },
    distance: {
      type: String,
      enum: ['km', 'miles'],
      default: 'km'
    }
  },
  
  // Subscription and Payment
  subscriptionType: {
    type: String,
    enum: ['free', 'premium', 'pro'],
    default: 'free'
  },
  subscriptionExpiry: Date,
  paymentHistory: [{
    amount: Number,
    currency: String,
    date: Date,
    plan: String,
    transactionId: String
  }],
  
  // Trainer Assignment
  assignedTrainer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Role Management
  role: {
    type: String,
    enum: ['user', 'trainer', 'admin'],
    default: 'user'
  },
  
  // Trainer-specific fields
  trainerInfo: {
    certifications: [{
      name: String,
      issuedBy: String,
      dateIssued: Date,
      expiryDate: Date
    }],
    specializations: [{
      type: String,
      enum: ['weight_loss', 'muscle_building', 'yoga', 'cardio', 'strength_training', 'nutrition', 'sports_specific']
    }],
    experience: Number, // years
    clients: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    bio: String,
    hourlyRate: Number
  },
  
  // Device and Push Notification Tokens
  deviceTokens: [{
    token: String,
    platform: {
      type: String,
      enum: ['ios', 'android', 'web']
    },
    lastUsed: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Account Status
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  isPhoneVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Last Activity
  lastLogin: Date,
  lastWorkout: Date,
  
  // Calculated Fields (will be updated via middleware)
  age: Number,
  bmi: Number,
  bmr: Number, // Basal Metabolic Rate
  tdee: Number, // Total Daily Energy Expenditure
  
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ assignedTrainer: 1 });
userSchema.index({ subscriptionType: 1 });
userSchema.index({ 'trainerInfo.clients': 1 });

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Pre-save middleware to calculate age, BMI, BMR, TDEE
userSchema.pre('save', function(next) {
  // Calculate age
  if (this.dateOfBirth) {
    const today = new Date();
    const birthDate = new Date(this.dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    this.age = age;
  }
  
  // Calculate BMI
  if (this.height.value && this.currentWeight.value) {
    let heightInMeters = this.height.value;
    let weightInKg = this.currentWeight.value;
    
    // Convert to metric if needed
    if (this.height.unit === 'ft') {
      heightInMeters = this.height.value * 0.3048;
    } else {
      heightInMeters = this.height.value / 100; // cm to meters
    }
    
    if (this.currentWeight.unit === 'lbs') {
      weightInKg = this.currentWeight.value * 0.453592;
    }
    
    this.bmi = parseFloat((weightInKg / (heightInMeters * heightInMeters)).toFixed(1));
  }
  
  // Calculate BMR using Mifflin-St Jeor Equation
  if (this.age && this.height.value && this.currentWeight.value && this.gender) {
    let heightInCm = this.height.value;
    let weightInKg = this.currentWeight.value;
    
    if (this.height.unit === 'ft') {
      heightInCm = this.height.value * 30.48;
    }
    
    if (this.currentWeight.unit === 'lbs') {
      weightInKg = this.currentWeight.value * 0.453592;
    }
    
    if (this.gender === 'male') {
      this.bmr = Math.round((10 * weightInKg) + (6.25 * heightInCm) - (5 * this.age) + 5);
    } else {
      this.bmr = Math.round((10 * weightInKg) + (6.25 * heightInCm) - (5 * this.age) - 161);
    }
    
    // Calculate TDEE
    const activityMultipliers = {
      'sedentary': 1.2,
      'lightly_active': 1.375,
      'moderately_active': 1.55,
      'very_active': 1.725,
      'extremely_active': 1.9
    };
    
    if (this.activityLevel) {
      this.tdee = Math.round(this.bmr * activityMultipliers[this.activityLevel]);
    }
  }
  
  next();
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Method to get safe user object (without sensitive data)
userSchema.methods.toSafeObject = function() {
  const userObject = this.toObject();
  delete userObject.password;
  delete userObject.deviceTokens;
  return userObject;
};

// Static method to find by email
userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase() });
};

module.exports = mongoose.model('User', userSchema);
