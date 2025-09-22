const express = require('express');
const { body, validationResult } = require('express-validator');
const { Measurement, Goal, Achievement, ProgressSummary, HabitTracking } = require('../models/Progress');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { userAccessMiddleware, trainerMiddleware } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/progress/measurements
// @desc    Get user's measurements
// @access  Private
router.get('/measurements', asyncHandler(async (req, res) => {
  const { startDate, endDate, limit = 10 } = req.query;
  const userId = req.user._id;

  const query = { user: userId };

  if (startDate && endDate) {
    query.date = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  }

  const measurements = await Measurement.find(query)
    .populate('verifiedBy', 'firstName lastName')
    .sort({ date: -1 })
    .limit(parseInt(limit));

  res.json({
    success: true,
    data: {
      measurements
    }
  });
}));

// @route   POST /api/progress/measurements
// @desc    Add new measurement
// @access  Private
router.post('/measurements', [
  body('weight.value').isNumeric().withMessage('Weight value must be a number'),
  body('date').optional().isISO8601().withMessage('Invalid date format')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const measurement = new Measurement({
    user: req.user._id,
    date: req.body.date || new Date(),
    ...req.body
  });

  await measurement.save();

  // Update user's current weight
  await req.user.updateOne({
    'currentWeight.value': req.body.weight.value,
    'currentWeight.unit': req.body.weight.unit || req.user.currentWeight.unit
  });

  res.status(201).json({
    success: true,
    message: 'Measurement added successfully',
    data: {
      measurement
    }
  });
}));

// @route   GET /api/progress/goals
// @desc    Get user's goals
// @access  Private
router.get('/goals', asyncHandler(async (req, res) => {
  const { status, category, page = 1, limit = 20 } = req.query;
  const userId = req.user._id;

  const query = { user: userId };

  if (status) {
    query.status = status;
  }

  if (category) {
    query.category = category;
  }

  const goals = await Goal.find(query)
    .populate('assignedBy', 'firstName lastName')
    .sort({ targetDate: 1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Goal.countDocuments(query);

  res.json({
    success: true,
    data: {
      goals,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalGoals: total
      }
    }
  });
}));

// @route   POST /api/progress/goals
// @desc    Create new goal
// @access  Private
router.post('/goals', [
  body('title').trim().notEmpty().withMessage('Goal title is required'),
  body('type').isIn([
    'weight_loss', 'weight_gain', 'muscle_gain', 'fat_loss', 'strength_increase',
    'endurance_improvement', 'flexibility_improvement', 'body_composition',
    'measurement_reduction', 'measurement_increase', 'habit_formation',
    'workout_consistency', 'diet_adherence', 'water_intake', 'sleep_improvement',
    'stress_reduction', 'custom'
  ]).withMessage('Invalid goal type'),
  body('category').isIn(['physical', 'mental', 'lifestyle', 'performance'])
    .withMessage('Invalid category'),
  body('targetValue.value').isNumeric().withMessage('Target value must be a number'),
  body('targetDate').isISO8601().withMessage('Invalid target date')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const goal = new Goal({
    user: req.user._id,
    ...req.body
  });

  await goal.save();

  res.status(201).json({
    success: true,
    message: 'Goal created successfully',
    data: {
      goal
    }
  });
}));

// @route   PUT /api/progress/goals/:goalId
// @desc    Update goal progress
// @access  Private
router.put('/goals/:goalId', asyncHandler(async (req, res) => {
  const { goalId } = req.params;
  const { currentValue, notes, status } = req.body;

  const goal = await Goal.findOne({ _id: goalId, user: req.user._id });

  if (!goal) {
    throw new AppError('Goal not found', 404);
  }

  if (currentValue !== undefined) {
    goal.currentValue = {
      value: currentValue.value,
      unit: currentValue.unit || goal.targetValue.unit,
      lastUpdated: new Date()
    };

    // Calculate progress percentage
    const startVal = goal.startValue?.value || 0;
    const targetVal = goal.targetValue.value;
    const currentVal = currentValue.value;

    if (goal.type.includes('reduction') || goal.type === 'weight_loss') {
      // For reduction goals (higher is worse)
      goal.progressPercentage = Math.min(100, Math.max(0, 
        ((startVal - currentVal) / (startVal - targetVal)) * 100
      ));
    } else {
      // For increase goals (higher is better)
      goal.progressPercentage = Math.min(100, Math.max(0,
        ((currentVal - startVal) / (targetVal - startVal)) * 100
      ));
    }

    // Add update to history
    goal.updates.push({
      value: currentVal,
      note: notes,
      addedBy: req.user._id
    });

    // Check if goal is completed
    if (goal.progressPercentage >= 100 && goal.status === 'active') {
      goal.status = 'completed';
      goal.completedDate = new Date();

      // Create achievement (simplified)
      const achievement = new Achievement({
        user: req.user._id,
        type: 'goal_completion',
        title: `Goal Achieved: ${goal.title}`,
        description: `Successfully completed the goal: ${goal.title}`,
        category: 'milestone',
        points: 100,
        relatedGoal: goal._id
      });

      await achievement.save();
    }
  }

  if (status && ['active', 'paused', 'cancelled'].includes(status)) {
    goal.status = status;
  }

  if (notes) {
    goal.notes = notes;
  }

  await goal.save();

  res.json({
    success: true,
    message: 'Goal updated successfully',
    data: {
      goal
    }
  });
}));

// @route   GET /api/progress/achievements
// @desc    Get user's achievements
// @access  Private
router.get('/achievements', asyncHandler(async (req, res) => {
  const { category, level, page = 1, limit = 20 } = req.query;
  const userId = req.user._id;

  const query = { user: userId };

  if (category) {
    query.category = category;
  }

  if (level) {
    query.level = level;
  }

  const achievements = await Achievement.find(query)
    .populate('relatedGoal', 'title type')
    .sort({ achievedDate: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Achievement.countDocuments(query);

  // Get achievement stats
  const stats = await Achievement.aggregate([
    { $match: { user: userId } },
    { $group: {
      _id: '$level',
      count: { $sum: 1 },
      totalPoints: { $sum: '$points' }
    }}
  ]);

  res.json({
    success: true,
    data: {
      achievements,
      stats,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalAchievements: total
      }
    }
  });
}));

// @route   GET /api/progress/summary
// @desc    Get progress summary
// @access  Private
router.get('/summary', asyncHandler(async (req, res) => {
  const { period = 'weekly' } = req.query;
  const userId = req.user._id;

  // Get date range based on period
  const now = new Date();
  let startDate;

  switch (period) {
    case 'weekly':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
      break;
    case 'monthly':
      startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
      break;
    case 'quarterly':
      startDate = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
      break;
    default:
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
  }

  // Get recent measurements
  const measurements = await Measurement.find({
    user: userId,
    date: { $gte: startDate }
  }).sort({ date: 1 });

  // Get active goals
  const activeGoals = await Goal.find({
    user: userId,
    status: 'active'
  });

  // Get recent achievements
  const recentAchievements = await Achievement.find({
    user: userId,
    achievedDate: { $gte: startDate }
  });

  // Calculate progress metrics
  const progressMetrics = {
    weightChange: 0,
    goalProgress: {
      total: activeGoals.length,
      onTrack: activeGoals.filter(g => g.progressPercentage >= 50).length,
      completed: recentAchievements.filter(a => a.type === 'goal_completion').length
    },
    achievements: recentAchievements.length,
    totalPoints: recentAchievements.reduce((sum, a) => sum + (a.points || 0), 0)
  };

  if (measurements.length >= 2) {
    const firstWeight = measurements[0].weight.value;
    const lastWeight = measurements[measurements.length - 1].weight.value;
    progressMetrics.weightChange = lastWeight - firstWeight;
  }

  res.json({
    success: true,
    data: {
      period,
      startDate,
      endDate: now,
      measurements,
      activeGoals,
      recentAchievements,
      progressMetrics
    }
  });
}));

// @route   GET /api/progress/habits
// @desc    Get user's habit tracking
// @access  Private
router.get('/habits', asyncHandler(async (req, res) => {
  const { habitType, isActive = true } = req.query;
  const userId = req.user._id;

  const query = { user: userId, isActive };

  if (habitType) {
    query.habitType = habitType;
  }

  const habits = await HabitTracking.find(query).sort({ createdAt: -1 });

  res.json({
    success: true,
    data: {
      habits
    }
  });
}));

// @route   POST /api/progress/habits
// @desc    Create new habit tracking
// @access  Private
router.post('/habits', [
  body('habitType').isIn([
    'workout', 'meditation', 'water_intake', 'sleep', 'nutrition',
    'supplements', 'stretching', 'cardio', 'strength_training',
    'meal_prep', 'weight_tracking', 'mood_tracking', 'gratitude',
    'steps', 'reading', 'custom'
  ]).withMessage('Invalid habit type'),
  body('title').trim().notEmpty().withMessage('Habit title is required'),
  body('targetFrequency').isIn(['daily', 'weekly', 'monthly'])
    .withMessage('Invalid target frequency')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const habit = new HabitTracking({
    user: req.user._id,
    ...req.body
  });

  await habit.save();

  res.status(201).json({
    success: true,
    message: 'Habit tracking created successfully',
    data: {
      habit
    }
  });
}));

// @route   POST /api/progress/habits/:habitId/log
// @desc    Log habit completion
// @access  Private
router.post('/habits/:habitId/log', [
  body('date').isISO8601().withMessage('Valid date is required'),
  body('completed').isBoolean().withMessage('Completed must be a boolean')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { habitId } = req.params;
  const { date, completed, value, notes, mood } = req.body;

  const habit = await HabitTracking.findOne({ _id: habitId, user: req.user._id });

  if (!habit) {
    throw new AppError('Habit not found', 404);
  }

  // Check if log already exists for this date
  const logDate = new Date(date).toDateString();
  const existingLogIndex = habit.logs.findIndex(
    log => log.date.toDateString() === logDate
  );

  const logEntry = {
    date: new Date(date),
    completed,
    value,
    notes,
    mood
  };

  if (existingLogIndex >= 0) {
    // Update existing log
    habit.logs[existingLogIndex] = logEntry;
  } else {
    // Add new log
    habit.logs.push(logEntry);
  }

  // Update streak and completion count
  if (completed) {
    habit.totalCompletions += 1;
    
    // Calculate current streak
    const sortedLogs = habit.logs
      .filter(log => log.completed)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    
    let currentStreak = 0;
    const today = new Date();
    
    for (const log of sortedLogs) {
      const logDate = new Date(log.date);
      const daysDiff = Math.floor((today - logDate) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === currentStreak) {
        currentStreak++;
      } else {
        break;
      }
    }
    
    habit.currentStreak = currentStreak;
    habit.longestStreak = Math.max(habit.longestStreak, currentStreak);
  }

  await habit.save();

  res.json({
    success: true,
    message: 'Habit logged successfully',
    data: {
      habit
    }
  });
}));

module.exports = router;
