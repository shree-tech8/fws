const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { Exercise, WorkoutPlan } = require('../models/Workout');
const { FoodItem, Recipe, MealPlan } = require('../models/Diet');
const { Notification, NotificationTemplate } = require('../models/Notification');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { adminMiddleware } = require('../middleware/auth');

const router = express.Router();

// Apply admin middleware to all routes
router.use(adminMiddleware);

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard statistics
// @access  Private - Admin
router.get('/dashboard', asyncHandler(async (req, res) => {
  // Get user statistics
  const totalUsers = await User.countDocuments({ isActive: true });
  const totalTrainers = await User.countDocuments({ role: 'trainer', isActive: true });
  const totalAdmins = await User.countDocuments({ role: 'admin', isActive: true });

  // Get content statistics
  const totalExercises = await Exercise.countDocuments({ isActive: true });
  const totalWorkoutPlans = await WorkoutPlan.countDocuments({ isActive: true });
  const totalFoodItems = await FoodItem.countDocuments({ isActive: true });
  const totalRecipes = await Recipe.countDocuments({ isActive: true });
  const totalMealPlans = await MealPlan.countDocuments({ isActive: true });

  // Get recent activity (last 30 days)
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  
  const newUsers = await User.countDocuments({
    createdAt: { $gte: thirtyDaysAgo },
    isActive: true
  });

  const activeUsers = await User.countDocuments({
    lastLogin: { $gte: thirtyDaysAgo },
    isActive: true
  });

  // Get subscription statistics
  const subscriptionStats = await User.aggregate([
    { $match: { isActive: true, role: 'user' } },
    { $group: { _id: '$subscriptionType', count: { $sum: 1 } } }
  ]);

  // Get user growth by month (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const userGrowth = await User.aggregate([
    {
      $match: {
        createdAt: { $gte: sixMonthsAgo },
        isActive: true
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  res.json({
    success: true,
    data: {
      users: {
        total: totalUsers,
        trainers: totalTrainers,
        admins: totalAdmins,
        newThisMonth: newUsers,
        activeUsers
      },
      content: {
        exercises: totalExercises,
        workoutPlans: totalWorkoutPlans,
        foodItems: totalFoodItems,
        recipes: totalRecipes,
        mealPlans: totalMealPlans
      },
      subscriptions: subscriptionStats,
      userGrowth
    }
  });
}));

// @route   GET /api/admin/users
// @desc    Get all users with filters
// @access  Private - Admin
router.get('/users', asyncHandler(async (req, res) => {
  const { 
    role, 
    subscriptionType, 
    isActive, 
    search,
    page = 1, 
    limit = 20,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = req.query;

  const query = {};

  if (role) query.role = role;
  if (subscriptionType) query.subscriptionType = subscriptionType;
  if (isActive !== undefined) query.isActive = isActive === 'true';

  if (search) {
    query.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }

  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

  const users = await User.find(query)
    .select('-password -deviceTokens')
    .populate('assignedTrainer', 'firstName lastName')
    .sort(sortOptions)
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await User.countDocuments(query);

  res.json({
    success: true,
    data: {
      users,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalUsers: total
      }
    }
  });
}));

// @route   POST /api/admin/users/:userId/subscription
// @desc    Update user subscription
// @access  Private - Admin
router.post('/users/:userId/subscription', [
  body('subscriptionType').isIn(['free', 'premium', 'pro'])
    .withMessage('Invalid subscription type'),
  body('subscriptionExpiry').optional().isISO8601()
    .withMessage('Invalid expiry date')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { userId } = req.params;
  const { subscriptionType, subscriptionExpiry } = req.body;

  const updateData = { subscriptionType };
  
  if (subscriptionType !== 'free' && subscriptionExpiry) {
    updateData.subscriptionExpiry = new Date(subscriptionExpiry);
  } else if (subscriptionType === 'free') {
    updateData.$unset = { subscriptionExpiry: 1 };
  }

  const user = await User.findByIdAndUpdate(userId, updateData, { new: true })
    .select('-password -deviceTokens');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.json({
    success: true,
    message: 'Subscription updated successfully',
    data: { user }
  });
}));

// @route   POST /api/admin/content/approve
// @desc    Approve content (exercises, recipes, etc.)
// @access  Private - Admin
router.post('/content/approve', [
  body('contentType').isIn(['exercise', 'workout_plan', 'food_item', 'recipe', 'meal_plan'])
    .withMessage('Invalid content type'),
  body('contentId').notEmpty().withMessage('Content ID is required'),
  body('approved').isBoolean().withMessage('Approved must be boolean')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { contentType, contentId, approved } = req.body;

  let Model;
  switch (contentType) {
    case 'exercise':
      Model = Exercise;
      break;
    case 'workout_plan':
      Model = WorkoutPlan;
      break;
    case 'food_item':
      Model = FoodItem;
      break;
    case 'recipe':
      Model = Recipe;
      break;
    case 'meal_plan':
      Model = MealPlan;
      break;
    default:
      throw new AppError('Invalid content type', 400);
  }

  const content = await Model.findByIdAndUpdate(
    contentId,
    { isActive: approved },
    { new: true }
  );

  if (!content) {
    throw new AppError('Content not found', 404);
  }

  res.json({
    success: true,
    message: `Content ${approved ? 'approved' : 'rejected'} successfully`,
    data: { content }
  });
}));

// @route   GET /api/admin/analytics
// @desc    Get detailed analytics
// @access  Private - Admin
router.get('/analytics', asyncHandler(async (req, res) => {
  const { period = 'month' } = req.query;

  let startDate;
  const endDate = new Date();

  switch (period) {
    case 'week':
      startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case 'month':
      startDate = new Date(endDate.getFullYear(), endDate.getMonth(), 1);
      break;
    case 'quarter':
      startDate = new Date(endDate.getFullYear(), endDate.getMonth() - 3, 1);
      break;
    case 'year':
      startDate = new Date(endDate.getFullYear(), 0, 1);
      break;
    default:
      startDate = new Date(endDate.getFullYear(), endDate.getMonth(), 1);
  }

  // User analytics
  const userAnalytics = await User.aggregate([
    {
      $facet: {
        totalUsers: [
          { $match: { isActive: true } },
          { $count: 'count' }
        ],
        usersByRole: [
          { $match: { isActive: true } },
          { $group: { _id: '$role', count: { $sum: 1 } } }
        ],
        usersBySubscription: [
          { $match: { isActive: true, role: 'user' } },
          { $group: { _id: '$subscriptionType', count: { $sum: 1 } } }
        ],
        usersByGoal: [
          { $match: { isActive: true, role: 'user' } },
          { $group: { _id: '$fitnessGoal', count: { $sum: 1 } } }
        ],
        activeUsers: [
          {
            $match: {
              isActive: true,
              lastLogin: { $gte: startDate }
            }
          },
          { $count: 'count' }
        ]
      }
    }
  ]);

  // Content analytics
  const contentAnalytics = await Promise.all([
    Exercise.countDocuments({ isActive: true }),
    WorkoutPlan.countDocuments({ isActive: true }),
    Recipe.countDocuments({ isActive: true }),
    MealPlan.countDocuments({ isActive: true })
  ]);

  res.json({
    success: true,
    data: {
      period,
      startDate,
      endDate,
      users: userAnalytics[0],
      content: {
        exercises: contentAnalytics[0],
        workoutPlans: contentAnalytics[1],
        recipes: contentAnalytics[2],
        mealPlans: contentAnalytics[3]
      }
    }
  });
}));

// @route   POST /api/admin/broadcast
// @desc    Send broadcast notification
// @access  Private - Admin
router.post('/broadcast', [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('body').trim().notEmpty().withMessage('Body is required'),
  body('targetAudience').optional().isObject()
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { title, body, targetAudience, icon, image } = req.body;

  // Build user query based on target audience
  let userQuery = { isActive: true };

  if (targetAudience) {
    if (targetAudience.subscriptionTypes?.length > 0) {
      userQuery.subscriptionType = { $in: targetAudience.subscriptionTypes };
    }
    if (targetAudience.roles?.length > 0) {
      userQuery.role = { $in: targetAudience.roles };
    }
    if (targetAudience.fitnessGoals?.length > 0) {
      userQuery.fitnessGoal = { $in: targetAudience.fitnessGoals };
    }
  }

  // Get target users
  const targetUsers = await User.find(userQuery).select('_id');
  const userIds = targetUsers.map(user => user._id);

  if (userIds.length === 0) {
    throw new AppError('No users match the target audience', 400);
  }

  // Create and send notifications
  const NotificationService = require('../services/notificationService');

  const notificationData = {
    sender: req.user._id,
    type: 'announcement',
    title,
    body,
    icon,
    image
  };

  const results = await NotificationService.sendToMultipleUsers(userIds, notificationData);

  const successCount = results.filter(r => r.success).length;
  const failureCount = results.length - successCount;

  res.json({
    success: true,
    message: `Broadcast sent to ${successCount} users (${failureCount} failed)`,
    data: {
      targetedUsers: userIds.length,
      successfulSends: successCount,
      failedSends: failureCount
    }
  });
}));

module.exports = router;
