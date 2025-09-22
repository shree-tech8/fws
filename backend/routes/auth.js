const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { NotificationPreferences } = require('../models/Notification');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

// Registration validation rules
const registerValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  body('firstName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  body('lastName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  body('dateOfBirth')
    .isISO8601()
    .withMessage('Please provide a valid date of birth'),
  body('gender')
    .isIn(['male', 'female', 'other'])
    .withMessage('Gender must be male, female, or other'),
  body('height.value')
    .isNumeric()
    .withMessage('Height value must be a number'),
  body('height.unit')
    .isIn(['cm', 'ft'])
    .withMessage('Height unit must be cm or ft'),
  body('currentWeight.value')
    .isNumeric()
    .withMessage('Current weight value must be a number'),
  body('currentWeight.unit')
    .isIn(['kg', 'lbs'])
    .withMessage('Current weight unit must be kg or lbs'),
  body('targetWeight.value')
    .isNumeric()
    .withMessage('Target weight value must be a number'),
  body('targetWeight.unit')
    .isIn(['kg', 'lbs'])
    .withMessage('Target weight unit must be kg or lbs'),
  body('fitnessGoal')
    .isIn(['fat_loss', 'muscle_gain', 'maintenance', 'strength', 'endurance', 'flexibility'])
    .withMessage('Please select a valid fitness goal'),
  body('activityLevel')
    .isIn(['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extremely_active'])
    .withMessage('Please select a valid activity level'),
  body('dietaryPreference')
    .isIn(['vegetarian', 'non_vegetarian', 'vegan', 'pescatarian'])
    .withMessage('Please select a valid dietary preference')
];

// Login validation rules
const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', registerValidation, asyncHandler(async (req, res) => {
  // Check for validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const {
    email, password, firstName, lastName, dateOfBirth, gender,
    phoneNumber, height, currentWeight, targetWeight, fitnessGoal,
    activityLevel, dietaryPreference, medicalConditions, allergies,
    preferredWorkoutTime, workoutDuration
  } = req.body;

  // Check if user already exists
  const existingUser = await User.findByEmail(email);
  if (existingUser) {
    throw new AppError('User with this email already exists', 400);
  }

  // Calculate age
  const birthDate = new Date(dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  // Validate age (must be at least 13 years old)
  if (age < 13) {
    throw new AppError('You must be at least 13 years old to register', 400);
  }

  // Create new user
  const user = new User({
    email,
    password,
    firstName,
    lastName,
    dateOfBirth,
    gender,
    phoneNumber,
    height,
    currentWeight,
    targetWeight,
    fitnessGoal,
    activityLevel,
    dietaryPreference,
    medicalConditions: medicalConditions || [],
    allergies: allergies || [],
    preferredWorkoutTime,
    workoutDuration: workoutDuration || 45,
    role: 'user'
  });

  await user.save();

  // Create default notification preferences
  const notificationPreferences = new NotificationPreferences({
    user: user._id
  });
  await notificationPreferences.save();

  // Generate token
  const token = generateToken(user._id);

  // Return user data without password
  const userResponse = user.toSafeObject();

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      user: userResponse,
      token
    }
  });
}));

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', loginValidation, asyncHandler(async (req, res) => {
  // Check for validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { email, password, deviceToken, platform } = req.body;

  // Find user by email
  const user = await User.findByEmail(email);
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  // Check if account is active
  if (!user.isActive) {
    throw new AppError('Account is deactivated. Please contact support', 401);
  }

  // Check password
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  // Update last login and device token
  const updateData = { lastLogin: new Date() };
  
  if (deviceToken && platform) {
    // Remove old device tokens for this device
    user.deviceTokens = user.deviceTokens.filter(
      device => device.token !== deviceToken
    );
    
    // Add new device token
    user.deviceTokens.push({
      token: deviceToken,
      platform,
      lastUsed: new Date()
    });
    
    updateData.deviceTokens = user.deviceTokens;
  }

  await User.findByIdAndUpdate(user._id, updateData);

  // Generate token
  const token = generateToken(user._id);

  // Return user data without password
  const userResponse = user.toSafeObject();

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      user: userResponse,
      token
    }
  });
}));

// @route   POST /api/auth/google
// @desc    Google OAuth login/register
// @access  Public
router.post('/google', asyncHandler(async (req, res) => {
  const { googleToken, deviceToken, platform } = req.body;

  if (!googleToken) {
    throw new AppError('Google token is required', 400);
  }

  // Here you would verify the Google token with Google's API
  // For now, we'll simulate the process
  // In production, use google-auth-library to verify the token
  
  // Simulated Google user data (replace with actual verification)
  const googleUser = {
    id: 'google_user_id',
    email: 'user@gmail.com',
    given_name: 'John',
    family_name: 'Doe',
    picture: 'https://example.com/profile.jpg'
  };

  // Check if user exists with this Google ID
  let user = await User.findOne({ googleId: googleUser.id });

  if (!user) {
    // Check if user exists with this email
    user = await User.findByEmail(googleUser.email);
    
    if (user) {
      // Link Google account to existing user
      user.googleId = googleUser.id;
      if (googleUser.picture && !user.profilePicture) {
        user.profilePicture = googleUser.picture;
      }
      await user.save();
    } else {
      // Create new user
      user = new User({
        email: googleUser.email,
        googleId: googleUser.id,
        firstName: googleUser.given_name,
        lastName: googleUser.family_name,
        profilePicture: googleUser.picture,
        isEmailVerified: true,
        // Set default values for required fields
        dateOfBirth: new Date('1990-01-01'), // User will need to update this
        gender: 'other', // User will need to update this
        height: { value: 170, unit: 'cm' },
        currentWeight: { value: 70, unit: 'kg' },
        targetWeight: { value: 70, unit: 'kg' },
        fitnessGoal: 'maintenance',
        activityLevel: 'moderately_active',
        dietaryPreference: 'vegetarian',
        role: 'user'
      });

      await user.save();

      // Create default notification preferences
      const notificationPreferences = new NotificationPreferences({
        user: user._id
      });
      await notificationPreferences.save();
    }
  }

  // Update device token if provided
  if (deviceToken && platform) {
    user.deviceTokens = user.deviceTokens.filter(
      device => device.token !== deviceToken
    );
    
    user.deviceTokens.push({
      token: deviceToken,
      platform,
      lastUsed: new Date()
    });
    
    await user.save();
  }

  // Update last login
  user.lastLogin = new Date();
  await user.save();

  // Generate token
  const token = generateToken(user._id);

  // Return user data
  const userResponse = user.toSafeObject();

  res.json({
    success: true,
    message: 'Google login successful',
    data: {
      user: userResponse,
      token,
      isNewUser: !user.dateOfBirth || user.dateOfBirth.getFullYear() === 1990
    }
  });
}));

// @route   GET /api/auth/me
// @desc    Get current user profile
// @access  Private
router.get('/me', authMiddleware, asyncHandler(async (req, res) => {
  const userResponse = req.user.toSafeObject();
  
  res.json({
    success: true,
    data: {
      user: userResponse
    }
  });
}));

// @route   PUT /api/auth/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', authMiddleware, asyncHandler(async (req, res) => {
  const allowedUpdates = [
    'firstName', 'lastName', 'phoneNumber', 'dateOfBirth', 'gender',
    'height', 'currentWeight', 'targetWeight', 'fitnessGoal', 'activityLevel',
    'dietaryPreference', 'medicalConditions', 'allergies', 'preferredWorkoutTime',
    'workoutDuration', 'notificationSettings', 'units'
  ];

  const updates = {};
  
  // Filter only allowed updates
  Object.keys(req.body).forEach(key => {
    if (allowedUpdates.includes(key)) {
      updates[key] = req.body[key];
    }
  });

  if (Object.keys(updates).length === 0) {
    throw new AppError('No valid updates provided', 400);
  }

  // Validate age if dateOfBirth is being updated
  if (updates.dateOfBirth) {
    const birthDate = new Date(updates.dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    if (age < 13) {
      throw new AppError('Age must be at least 13 years', 400);
    }
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    updates,
    { new: true, runValidators: true }
  );

  const userResponse = user.toSafeObject();

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      user: userResponse
    }
  });
}));

// @route   PUT /api/auth/change-password
// @desc    Change user password
// @access  Private
router.put('/change-password', authMiddleware, [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('New password must contain at least one uppercase letter, one lowercase letter, and one number')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { currentPassword, newPassword } = req.body;

  // Get user with password
  const user = await User.findById(req.user._id);

  // Check current password
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new AppError('Current password is incorrect', 400);
  }

  // Update password
  user.password = newPassword;
  await user.save();

  res.json({
    success: true,
    message: 'Password changed successfully'
  });
}));

// @route   POST /api/auth/logout
// @desc    Logout user (remove device token)
// @access  Private
router.post('/logout', authMiddleware, asyncHandler(async (req, res) => {
  const { deviceToken } = req.body;

  if (deviceToken) {
    // Remove device token
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { deviceTokens: { token: deviceToken } }
    });
  }

  res.json({
    success: true,
    message: 'Logged out successfully'
  });
}));

// @route   DELETE /api/auth/account
// @desc    Delete user account
// @access  Private
router.delete('/account', authMiddleware, asyncHandler(async (req, res) => {
  const { password } = req.body;

  if (!password) {
    throw new AppError('Password is required to delete account', 400);
  }

  // Verify password
  const isMatch = await req.user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Incorrect password', 400);
  }

  // Instead of deleting, deactivate the account
  await User.findByIdAndUpdate(req.user._id, {
    isActive: false,
    email: `deleted_${Date.now()}_${req.user.email}` // Prevent email conflicts
  });

  res.json({
    success: true,
    message: 'Account deleted successfully'
  });
}));

// @route   POST /api/auth/verify-email
// @desc    Send email verification (placeholder)
// @access  Private
router.post('/verify-email', authMiddleware, asyncHandler(async (req, res) => {
  // In production, implement email verification logic
  // For now, just mark as verified
  await User.findByIdAndUpdate(req.user._id, {
    isEmailVerified: true
  });

  res.json({
    success: true,
    message: 'Email verification sent (simulated)'
  });
}));

module.exports = router;
