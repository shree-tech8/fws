const express = require('express');
const { body, validationResult } = require('express-validator');
const { HabitTracking } = require('../models/Progress');
const { FoodLog } = require('../models/Diet');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

const router = express.Router();

// @route   POST /api/tracker/water
// @desc    Log water intake
// @access  Private
router.post('/water', [
  body('amount').isNumeric().withMessage('Amount must be a number'),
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

  const { amount, date } = req.body;
  const userId = req.user._id;
  const logDate = date ? new Date(date) : new Date();

  // Find or create food log for the date
  const startOfDay = new Date(logDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(logDate);
  endOfDay.setHours(23, 59, 59, 999);

  let foodLog = await FoodLog.findOne({
    user: userId,
    date: { $gte: startOfDay, $lte: endOfDay }
  });

  if (!foodLog) {
    foodLog = new FoodLog({
      user: userId,
      date: logDate,
      meals: {
        breakfast: [],
        lunch: [],
        dinner: [],
        morningSnack: [],
        eveningSnack: []
      },
      waterIntake: {
        target: 2000,
        consumed: 0,
        logs: []
      }
    });
  }

  // Add water log
  foodLog.waterIntake.logs.push({
    amount,
    time: new Date()
  });

  foodLog.waterIntake.consumed += amount;

  await foodLog.save();

  res.json({
    success: true,
    message: 'Water intake logged successfully',
    data: {
      waterIntake: foodLog.waterIntake
    }
  });
}));

// @route   GET /api/tracker/water
// @desc    Get water intake for date range
// @access  Private
router.get('/water', asyncHandler(async (req, res) => {
  const { startDate, endDate, date } = req.query;
  const userId = req.user._id;

  let query = { user: userId };

  if (date) {
    const logDate = new Date(date);
    const startOfDay = new Date(logDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(logDate);
    endOfDay.setHours(23, 59, 59, 999);
    
    query.date = { $gte: startOfDay, $lte: endOfDay };
  } else if (startDate && endDate) {
    query.date = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  } else {
    // Default to last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    query.date = { $gte: sevenDaysAgo };
  }

  const waterLogs = await FoodLog.find(query)
    .select('date waterIntake')
    .sort({ date: -1 });

  res.json({
    success: true,
    data: {
      waterLogs
    }
  });
}));

// @route   POST /api/tracker/sleep
// @desc    Log sleep data
// @access  Private
router.post('/sleep', [
  body('bedtime').isISO8601().withMessage('Invalid bedtime format'),
  body('wakeupTime').isISO8601().withMessage('Invalid wakeup time format'),
  body('quality').optional().isInt({ min: 1, max: 5 }).withMessage('Quality must be 1-5')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { bedtime, wakeupTime, quality, notes } = req.body;
  const userId = req.user._id;

  // Calculate sleep duration
  const bedtimeDate = new Date(bedtime);
  const wakeupDate = new Date(wakeupTime);
  const durationHours = (wakeupDate - bedtimeDate) / (1000 * 60 * 60);

  // Create or update habit tracking for sleep
  const sleepDate = new Date(wakeupTime);
  sleepDate.setHours(0, 0, 0, 0);

  let sleepHabit = await HabitTracking.findOne({
    user: userId,
    habitType: 'sleep',
    isActive: true
  });

  if (!sleepHabit) {
    sleepHabit = new HabitTracking({
      user: userId,
      habitType: 'sleep',
      title: 'Sleep Tracking',
      targetFrequency: 'daily',
      targetValue: { value: 8, unit: 'hours' },
      logs: []
    });
  }

  // Check if log already exists for this date
  const logDateString = sleepDate.toDateString();
  const existingLogIndex = sleepHabit.logs.findIndex(
    log => log.date.toDateString() === logDateString
  );

  const logEntry = {
    date: sleepDate,
    completed: durationHours >= 6, // Consider completed if >= 6 hours
    value: durationHours,
    notes: `Bedtime: ${bedtimeDate.toLocaleTimeString()}, Wakeup: ${wakeupDate.toLocaleTimeString()}${notes ? `, ${notes}` : ''}`,
    mood: quality ? (quality >= 4 ? 'good' : quality >= 3 ? 'okay' : 'poor') : undefined
  };

  if (existingLogIndex >= 0) {
    sleepHabit.logs[existingLogIndex] = logEntry;
  } else {
    sleepHabit.logs.push(logEntry);
  }

  // Update completion stats
  if (logEntry.completed) {
    sleepHabit.totalCompletions = sleepHabit.logs.filter(log => log.completed).length;
  }

  await sleepHabit.save();

  res.json({
    success: true,
    message: 'Sleep data logged successfully',
    data: {
      sleepLog: logEntry,
      duration: durationHours,
      habit: sleepHabit
    }
  });
}));

// @route   GET /api/tracker/sleep
// @desc    Get sleep data
// @access  Private
router.get('/sleep', asyncHandler(async (req, res) => {
  const { startDate, endDate, limit = 30 } = req.query;
  const userId = req.user._id;

  const sleepHabit = await HabitTracking.findOne({
    user: userId,
    habitType: 'sleep',
    isActive: true
  });

  if (!sleepHabit) {
    return res.json({
      success: true,
      data: {
        sleepLogs: []
      }
    });
  }

  let logs = sleepHabit.logs;

  if (startDate && endDate) {
    logs = logs.filter(log => {
      const logDate = new Date(log.date);
      return logDate >= new Date(startDate) && logDate <= new Date(endDate);
    });
  }

  // Sort by date and limit
  logs = logs.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, parseInt(limit));

  res.json({
    success: true,
    data: {
      sleepLogs: logs,
      averageDuration: logs.length > 0 ? 
        logs.reduce((sum, log) => sum + (log.value || 0), 0) / logs.length : 0,
      totalNights: logs.length,
      qualitySleepNights: logs.filter(log => log.completed).length
    }
  });
}));

// @route   POST /api/tracker/mood
// @desc    Log mood
// @access  Private
router.post('/mood', [
  body('mood').isIn(['excellent', 'good', 'okay', 'poor', 'terrible'])
    .withMessage('Invalid mood value'),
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

  const { mood, notes, date } = req.body;
  const userId = req.user._id;
  const logDate = date ? new Date(date) : new Date();

  // Create or update habit tracking for mood
  let moodHabit = await HabitTracking.findOne({
    user: userId,
    habitType: 'mood_tracking',
    isActive: true
  });

  if (!moodHabit) {
    moodHabit = new HabitTracking({
      user: userId,
      habitType: 'mood_tracking',
      title: 'Daily Mood Tracking',
      targetFrequency: 'daily',
      logs: []
    });
  }

  // Check if log already exists for this date
  const logDateString = logDate.toDateString();
  const existingLogIndex = moodHabit.logs.findIndex(
    log => log.date.toDateString() === logDateString
  );

  const logEntry = {
    date: logDate,
    completed: true,
    mood,
    notes
  };

  if (existingLogIndex >= 0) {
    moodHabit.logs[existingLogIndex] = logEntry;
  } else {
    moodHabit.logs.push(logEntry);
  }

  moodHabit.totalCompletions = moodHabit.logs.length;

  await moodHabit.save();

  res.json({
    success: true,
    message: 'Mood logged successfully',
    data: {
      moodLog: logEntry
    }
  });
}));

// @route   GET /api/tracker/mood
// @desc    Get mood data
// @access  Private
router.get('/mood', asyncHandler(async (req, res) => {
  const { startDate, endDate, limit = 30 } = req.query;
  const userId = req.user._id;

  const moodHabit = await HabitTracking.findOne({
    user: userId,
    habitType: 'mood_tracking',
    isActive: true
  });

  if (!moodHabit) {
    return res.json({
      success: true,
      data: {
        moodLogs: []
      }
    });
  }

  let logs = moodHabit.logs;

  if (startDate && endDate) {
    logs = logs.filter(log => {
      const logDate = new Date(log.date);
      return logDate >= new Date(startDate) && logDate <= new Date(endDate);
    });
  }

  // Sort by date and limit
  logs = logs.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, parseInt(limit));

  // Calculate mood statistics
  const moodCounts = logs.reduce((acc, log) => {
    acc[log.mood] = (acc[log.mood] || 0) + 1;
    return acc;
  }, {});

  res.json({
    success: true,
    data: {
      moodLogs: logs,
      moodCounts,
      totalEntries: logs.length,
      averageMood: this.calculateAverageMood(logs)
    }
  });
}));

// Helper function to calculate average mood
router.calculateAverageMood = function(logs) {
  if (logs.length === 0) return null;

  const moodValues = {
    'terrible': 1,
    'poor': 2,
    'okay': 3,
    'good': 4,
    'excellent': 5
  };

  const totalValue = logs.reduce((sum, log) => {
    return sum + (moodValues[log.mood] || 3);
  }, 0);

  const average = totalValue / logs.length;
  
  // Convert back to mood string
  if (average >= 4.5) return 'excellent';
  if (average >= 3.5) return 'good';
  if (average >= 2.5) return 'okay';
  if (average >= 1.5) return 'poor';
  return 'terrible';
};

// @route   GET /api/tracker/summary
// @desc    Get tracking summary for dashboard
// @access  Private
router.get('/summary', asyncHandler(async (req, res) => {
  const { date } = req.query;
  const userId = req.user._id;
  const today = date ? new Date(date) : new Date();
  
  const startOfDay = new Date(today);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(today);
  endOfDay.setHours(23, 59, 59, 999);

  // Get today's water intake
  const todayFoodLog = await FoodLog.findOne({
    user: userId,
    date: { $gte: startOfDay, $lte: endOfDay }
  });

  // Get today's habits
  const habits = await HabitTracking.find({
    user: userId,
    isActive: true
  });

  const habitSummary = habits.map(habit => {
    const todayLog = habit.logs.find(log => 
      log.date.toDateString() === today.toDateString()
    );

    return {
      habitType: habit.habitType,
      title: habit.title,
      completed: todayLog?.completed || false,
      value: todayLog?.value,
      mood: todayLog?.mood,
      currentStreak: habit.currentStreak,
      longestStreak: habit.longestStreak
    };
  });

  res.json({
    success: true,
    data: {
      date: today,
      waterIntake: todayFoodLog?.waterIntake || { target: 2000, consumed: 0, logs: [] },
      habits: habitSummary,
      totalHabits: habits.length,
      completedHabits: habitSummary.filter(h => h.completed).length
    }
  });
}));

module.exports = router;
