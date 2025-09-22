const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { Measurement, Goal, Achievement } = require('../models/Progress');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { roleMiddleware, userAccessMiddleware, trainerMiddleware } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/users/profile/:userId?
// @desc    Get user profile (own or other user's if authorized)
// @access  Private
router.get('/profile/:userId?', userAccessMiddleware, asyncHandler(async (req, res) => {
  const userId = req.params.userId || req.user._id;
  
  const user = await User.findById(userId)
    .populate('assignedTrainer', 'firstName lastName profilePicture trainerInfo.specializations')
    .select('-password -deviceTokens');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  const userResponse = user.toSafeObject();

  res.json({
    success: true,
    data: {
      user: userResponse
    }
  });
}));

// @route   GET /api/users/dashboard
// @desc    Get user dashboard data
// @access  Private
router.get('/dashboard', asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const today = new Date();
  const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  // Get recent measurements
  const recentMeasurement = await Measurement.findOne({ user: userId })
    .sort({ date: -1 })
    .limit(1);

  // Get active goals
  const activeGoals = await Goal.find({ 
    user: userId, 
    status: 'active' 
  }).sort({ targetDate: 1 }).limit(5);

  // Get recent achievements
  const recentAchievements = await Achievement.find({ user: userId })
    .sort({ achievedDate: -1 })
    .limit(3);

  // Calculate goal progress
  const goalStats = {
    total: activeGoals.length,
    onTrack: activeGoals.filter(goal => goal.progressPercentage >= 50).length,
    overdue: activeGoals.filter(goal => new Date() > goal.targetDate).length
  };

  // Get weekly progress summary (placeholder)
  const weeklyProgress = {
    workoutsCompleted: 4, // This would come from WorkoutSession model
    caloriesBurned: 1200,
    avgWorkoutDuration: 45,
    consistency: 80
  };

  res.json({
    success: true,
    data: {
      user: req.user.toSafeObject(),
      currentMeasurement: recentMeasurement,
      activeGoals,
      recentAchievements,
      goalStats,
      weeklyProgress
    }
  });
}));

// @route   GET /api/users/search
// @desc    Search users (trainers only)
// @access  Private - Trainer/Admin
router.get('/search', trainerMiddleware, asyncHandler(async (req, res) => {
  const { q, role, page = 1, limit = 20 } = req.query;

  const query = {};
  
  if (q) {
    query.$or = [
      { firstName: { $regex: q, $options: 'i' } },
      { lastName: { $regex: q, $options: 'i' } },
      { email: { $regex: q, $options: 'i' } }
    ];
  }

  if (role) {
    query.role = role;
  }

  // Trainers can only see their clients and other users (not other trainers)
  if (req.user.role === 'trainer') {
    query.$or = [
      { _id: { $in: req.user.trainerInfo.clients } },
      { role: 'user', assignedTrainer: null }
    ];
  }

  const users = await User.find(query)
    .select('firstName lastName email profilePicture role fitnessGoal subscriptionType createdAt')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await User.countDocuments(query);

  res.json({
    success: true,
    data: {
      users,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalUsers: total
      }
    }
  });
}));

// @route   PUT /api/users/:userId/assign-trainer
// @desc    Assign trainer to user
// @access  Private - Admin/Trainer
router.put('/:userId/assign-trainer', trainerMiddleware, asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { trainerId } = req.body;

  if (!trainerId) {
    throw new AppError('Trainer ID is required', 400);
  }

  // Verify trainer exists and is actually a trainer
  const trainer = await User.findById(trainerId);
  if (!trainer || (trainer.role !== 'trainer' && trainer.role !== 'admin')) {
    throw new AppError('Invalid trainer ID', 400);
  }

  // Verify user exists
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Check if trainer is trying to assign to their own client or if admin
  if (req.user.role === 'trainer' && req.user._id.toString() !== trainerId) {
    throw new AppError('Trainers can only assign themselves', 403);
  }

  // Update user's assigned trainer
  await User.findByIdAndUpdate(userId, { assignedTrainer: trainerId });

  // Add user to trainer's client list
  await User.findByIdAndUpdate(trainerId, {
    $addToSet: { 'trainerInfo.clients': userId }
  });

  res.json({
    success: true,
    message: 'Trainer assigned successfully'
  });
}));

// @route   PUT /api/users/:userId/remove-trainer
// @desc    Remove trainer from user
// @access  Private - Admin/Trainer
router.put('/:userId/remove-trainer', trainerMiddleware, asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (!user.assignedTrainer) {
    throw new AppError('User has no assigned trainer', 400);
  }

  // Check if trainer is trying to remove themselves or if admin
  if (req.user.role === 'trainer' && 
      req.user._id.toString() !== user.assignedTrainer.toString()) {
    throw new AppError('Access denied', 403);
  }

  const trainerId = user.assignedTrainer;

  // Remove trainer from user
  await User.findByIdAndUpdate(userId, { $unset: { assignedTrainer: 1 } });

  // Remove user from trainer's client list
  await User.findByIdAndUpdate(trainerId, {
    $pull: { 'trainerInfo.clients': userId }
  });

  res.json({
    success: true,
    message: 'Trainer removed successfully'
  });
}));

// @route   GET /api/users/clients
// @desc    Get trainer's clients
// @access  Private - Trainer
router.get('/clients', trainerMiddleware, asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status = 'active' } = req.query;

  const query = { 
    _id: { $in: req.user.trainerInfo.clients },
    isActive: status === 'active'
  };

  const clients = await User.find(query)
    .select('firstName lastName email profilePicture fitnessGoal currentWeight targetWeight subscriptionType lastLogin createdAt')
    .sort({ lastLogin: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await User.countDocuments(query);

  // Get quick stats for each client
  const clientsWithStats = await Promise.all(clients.map(async (client) => {
    const recentMeasurement = await Measurement.findOne({ user: client._id })
      .sort({ date: -1 })
      .limit(1);

    const activeGoals = await Goal.countDocuments({ 
      user: client._id, 
      status: 'active' 
    });

    return {
      ...client.toObject(),
      stats: {
        recentWeight: recentMeasurement?.weight || null,
        activeGoals,
        daysWithTrainer: Math.floor((new Date() - client.createdAt) / (1000 * 60 * 60 * 24))
      }
    };
  }));

  res.json({
    success: true,
    data: {
      clients: clientsWithStats,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalClients: total
      }
    }
  });
}));

// @route   PUT /api/users/subscription
// @desc    Update user subscription
// @access  Private - Admin
router.put('/subscription', roleMiddleware('admin'), asyncHandler(async (req, res) => {
  const { userId, subscriptionType, subscriptionExpiry } = req.body;

  if (!userId || !subscriptionType) {
    throw new AppError('User ID and subscription type are required', 400);
  }

  const validSubscriptions = ['free', 'premium', 'pro'];
  if (!validSubscriptions.includes(subscriptionType)) {
    throw new AppError('Invalid subscription type', 400);
  }

  const updateData = { subscriptionType };
  
  if (subscriptionType !== 'free' && subscriptionExpiry) {
    updateData.subscriptionExpiry = new Date(subscriptionExpiry);
  }

  const user = await User.findByIdAndUpdate(userId, updateData, { new: true })
    .select('-password -deviceTokens');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.json({
    success: true,
    message: 'Subscription updated successfully',
    data: {
      user: user.toSafeObject()
    }
  });
}));

// @route   GET /api/users/stats
// @desc    Get user statistics (admin only)
// @access  Private - Admin
router.get('/stats', roleMiddleware('admin'), asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments({ isActive: true });
  const totalTrainers = await User.countDocuments({ role: 'trainer', isActive: true });
  
  const subscriptionStats = await User.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$subscriptionType', count: { $sum: 1 } } }
  ]);

  const usersByGoal = await User.aggregate([
    { $match: { isActive: true, role: 'user' } },
    { $group: { _id: '$fitnessGoal', count: { $sum: 1 } } }
  ]);

  const usersByActivity = await User.aggregate([
    { $match: { isActive: true, role: 'user' } },
    { $group: { _id: '$activityLevel', count: { $sum: 1 } } }
  ]);

  // Get new users this month
  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const newUsersThisMonth = await User.countDocuments({
    createdAt: { $gte: startOfMonth },
    isActive: true
  });

  // Get active users (logged in within last 30 days)
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const activeUsers = await User.countDocuments({
    lastLogin: { $gte: thirtyDaysAgo },
    isActive: true
  });

  res.json({
    success: true,
    data: {
      totalUsers,
      totalTrainers,
      newUsersThisMonth,
      activeUsers,
      subscriptionStats,
      usersByGoal,
      usersByActivity
    }
  });
}));

// @route   PUT /api/users/:userId/status
// @desc    Activate/Deactivate user account
// @access  Private - Admin
router.put('/:userId/status', roleMiddleware('admin'), asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { isActive } = req.body;

  if (typeof isActive !== 'boolean') {
    throw new AppError('isActive must be a boolean value', 400);
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { isActive },
    { new: true }
  ).select('-password -deviceTokens');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.json({
    success: true,
    message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
    data: {
      user: user.toSafeObject()
    }
  });
}));

module.exports = router;
