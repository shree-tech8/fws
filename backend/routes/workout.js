const express = require('express');
const { body, validationResult } = require('express-validator');
const { Exercise, WorkoutPlan, WorkoutSession } = require('../models/Workout');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { trainerMiddleware, subscriptionMiddleware } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/workouts/exercises
// @desc    Get exercises with search and filters
// @access  Private
router.get('/exercises', asyncHandler(async (req, res) => {
  const { 
    search, 
    category, 
    subCategory,
    muscleGroups,
    equipment,
    difficulty,
    type,
    environment,
    page = 1, 
    limit = 20 
  } = req.query;

  const query = { isActive: true };

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } }
    ];
  }

  if (category) {
    query.category = category;
  }

  if (subCategory) {
    query.subCategory = subCategory;
  }

  if (muscleGroups) {
    const muscleGroupsArray = Array.isArray(muscleGroups) ? muscleGroups : [muscleGroups];
    query.muscleGroups = { $in: muscleGroupsArray };
  }

  if (equipment) {
    const equipmentArray = Array.isArray(equipment) ? equipment : [equipment];
    query.equipment = { $in: equipmentArray };
  }

  if (difficulty) {
    query.difficulty = difficulty;
  }

  if (type) {
    query.type = type;
  }

  if (environment) {
    query.environment = environment;
  }

  const exercises = await Exercise.find(query)
    .populate('createdBy', 'firstName lastName')
    .sort({ 'rating.average': -1, name: 1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Exercise.countDocuments(query);

  res.json({
    success: true,
    data: {
      exercises,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total
      }
    }
  });
}));

// @route   GET /api/workouts/exercises/:id
// @desc    Get single exercise details
// @access  Private
router.get('/exercises/:id', asyncHandler(async (req, res) => {
  const exercise = await Exercise.findById(req.params.id)
    .populate('createdBy', 'firstName lastName profilePicture trainerInfo.specializations');

  if (!exercise || !exercise.isActive) {
    throw new AppError('Exercise not found', 404);
  }

  res.json({
    success: true,
    data: {
      exercise
    }
  });
}));

// @route   POST /api/workouts/exercises
// @desc    Create new exercise (trainers only)
// @access  Private - Trainer
router.post('/exercises', trainerMiddleware, [
  body('name').trim().notEmpty().withMessage('Exercise name is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('category').isIn([
    'bodybuilding', 'fat_loss', 'yoga', 'pranayama', 'breathing_exercises',
    'cardio', 'strength_training', 'flexibility', 'balance', 'core',
    'warm_up', 'cool_down', 'stretching', 'rehabilitation'
  ]).withMessage('Invalid category'),
  body('difficulty').isIn(['beginner', 'intermediate', 'advanced', 'expert'])
    .withMessage('Invalid difficulty level'),
  body('type').isIn(['strength', 'cardio', 'flexibility', 'balance', 'endurance', 'power', 'agility'])
    .withMessage('Invalid exercise type'),
  body('environment').isIn(['home', 'gym', 'outdoor', 'indoor', 'anywhere'])
    .withMessage('Invalid environment'),
  body('instructions').isArray({ min: 1 }).withMessage('At least one instruction step is required')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const exercise = new Exercise({
    ...req.body,
    createdBy: req.user._id
  });

  await exercise.save();

  await exercise.populate('createdBy', 'firstName lastName');

  res.status(201).json({
    success: true,
    message: 'Exercise created successfully',
    data: {
      exercise
    }
  });
}));

// @route   GET /api/workouts/plans
// @desc    Get workout plans with filters
// @access  Private
router.get('/plans', asyncHandler(async (req, res) => {
  const { 
    search,
    category, 
    level,
    environment,
    fitnessGoals,
    duration,
    isPremium,
    page = 1, 
    limit = 20 
  } = req.query;

  const query = { isActive: true };

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } }
    ];
  }

  if (category) {
    query.category = category;
  }

  if (level) {
    query.level = level;
  }

  if (environment) {
    query.environment = environment;
  }

  if (fitnessGoals) {
    const goalsArray = Array.isArray(fitnessGoals) ? fitnessGoals : [fitnessGoals];
    query.fitnessGoals = { $in: goalsArray };
  }

  if (duration) {
    query['duration.weeks'] = parseInt(duration);
  }

  if (isPremium !== undefined) {
    query.isPremium = isPremium === 'true';
  }

  // Filter premium content based on user subscription
  if (req.user.subscriptionType === 'free') {
    query.isPremium = false;
  }

  const workoutPlans = await WorkoutPlan.find(query)
    .populate('createdBy', 'firstName lastName profilePicture')
    .sort({ 'rating.average': -1, createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await WorkoutPlan.countDocuments(query);

  res.json({
    success: true,
    data: {
      workoutPlans,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total
      }
    }
  });
}));

// @route   GET /api/workouts/plans/:id
// @desc    Get single workout plan details
// @access  Private
router.get('/plans/:id', asyncHandler(async (req, res) => {
  const workoutPlan = await WorkoutPlan.findById(req.params.id)
    .populate('createdBy', 'firstName lastName profilePicture trainerInfo.specializations')
    .populate('weeks.workouts.warmUp.exercises.exercise', 'name images muscleGroups equipment')
    .populate('weeks.workouts.mainWorkout.exercises.exercise', 'name images muscleGroups equipment')
    .populate('weeks.workouts.coolDown.exercises.exercise', 'name images muscleGroups equipment');

  if (!workoutPlan || !workoutPlan.isActive) {
    throw new AppError('Workout plan not found', 404);
  }

  // Check if user has access to premium content
  if (workoutPlan.isPremium && req.user.subscriptionType === 'free') {
    throw new AppError('Premium subscription required', 403);
  }

  res.json({
    success: true,
    data: {
      workoutPlan
    }
  });
}));

// @route   POST /api/workouts/plans
// @desc    Create workout plan (trainers only)
// @access  Private - Trainer
router.post('/plans', trainerMiddleware, subscriptionMiddleware('premium'), [
  body('name').trim().notEmpty().withMessage('Workout plan name is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('category').isIn([
    'bodybuilding', 'fat_loss', 'yoga', 'pranayama', 'breathing_exercises',
    'cardio', 'strength_training', 'flexibility', 'endurance',
    'home_workout', 'gym_workout', 'outdoor_workout'
  ]).withMessage('Invalid category'),
  body('level').isIn(['beginner', 'intermediate', 'advanced', 'expert'])
    .withMessage('Invalid level'),
  body('duration.weeks').isNumeric().withMessage('Duration weeks must be a number'),
  body('duration.daysPerWeek').isNumeric().custom((value) => {
    if (value < 1 || value > 7) {
      throw new Error('Days per week must be between 1 and 7');
    }
    return true;
  }),
  body('environment').isIn(['home', 'gym', 'outdoor', 'indoor', 'anywhere'])
    .withMessage('Invalid environment')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  // Verify referenced exercises exist
  if (req.body.weeks && req.body.weeks.length > 0) {
    const exerciseIds = [];
    
    req.body.weeks.forEach(week => {
      week.workouts.forEach(workout => {
        if (workout.warmUp && workout.warmUp.exercises) {
          exerciseIds.push(...workout.warmUp.exercises.map(ex => ex.exercise));
        }
        if (workout.mainWorkout && workout.mainWorkout.exercises) {
          exerciseIds.push(...workout.mainWorkout.exercises.map(ex => ex.exercise));
        }
        if (workout.coolDown && workout.coolDown.exercises) {
          exerciseIds.push(...workout.coolDown.exercises.map(ex => ex.exercise));
        }
      });
    });

    if (exerciseIds.length > 0) {
      const existingExercises = await Exercise.find({ 
        _id: { $in: exerciseIds },
        isActive: true 
      });

      if (existingExercises.length !== [...new Set(exerciseIds)].length) {
        throw new AppError('One or more exercises not found', 400);
      }
    }
  }

  const workoutPlan = new WorkoutPlan({
    ...req.body,
    createdBy: req.user._id
  });

  await workoutPlan.save();

  await workoutPlan.populate('createdBy', 'firstName lastName');

  res.status(201).json({
    success: true,
    message: 'Workout plan created successfully',
    data: {
      workoutPlan
    }
  });
}));

// @route   POST /api/workouts/plans/:planId/assign
// @desc    Assign workout plan to user (trainers only)
// @access  Private - Trainer
router.post('/plans/:planId/assign', trainerMiddleware, [
  body('userId').notEmpty().withMessage('User ID is required')
], asyncHandler(async (req, res) => {
  const { planId } = req.params;
  const { userId } = req.body;

  const workoutPlan = await WorkoutPlan.findById(planId);
  if (!workoutPlan) {
    throw new AppError('Workout plan not found', 404);
  }

  // Check if trainer has access to assign this plan
  if (req.user.role === 'trainer' && 
      workoutPlan.createdBy.toString() !== req.user._id.toString()) {
    throw new AppError('You can only assign your own workout plans', 403);
  }

  // Add user to assigned users if not already assigned
  if (!workoutPlan.assignedUsers.includes(userId)) {
    workoutPlan.assignedUsers.push(userId);
    await workoutPlan.save();
  }

  res.json({
    success: true,
    message: 'Workout plan assigned successfully'
  });
}));

// @route   GET /api/workouts/sessions
// @desc    Get user's workout sessions
// @access  Private
router.get('/sessions', asyncHandler(async (req, res) => {
  const { 
    startDate, 
    endDate, 
    status,
    workoutPlan,
    page = 1, 
    limit = 20 
  } = req.query;

  const query = { user: req.user._id };

  if (startDate && endDate) {
    query.date = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  }

  if (status) {
    query.status = status;
  }

  if (workoutPlan) {
    query.workoutPlan = workoutPlan;
  }

  const workoutSessions = await WorkoutSession.find(query)
    .populate('workoutPlan', 'name category level')
    .populate('exercises.exercise', 'name muscleGroups equipment')
    .sort({ date: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await WorkoutSession.countDocuments(query);

  res.json({
    success: true,
    data: {
      workoutSessions,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total
      }
    }
  });
}));

// @route   POST /api/workouts/sessions
// @desc    Start a new workout session
// @access  Private
router.post('/sessions', [
  body('date').isISO8601().withMessage('Valid date is required'),
  body('exercises').isArray({ min: 1 }).withMessage('At least one exercise is required')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const workoutSession = new WorkoutSession({
    user: req.user._id,
    date: req.body.date,
    workoutPlan: req.body.workoutPlan,
    customWorkout: req.body.customWorkout,
    exercises: req.body.exercises.map(exercise => ({
      exercise: exercise.exercise,
      plannedSets: exercise.plannedSets || 0,
      completedSets: []
    })),
    startTime: new Date(),
    status: 'in_progress'
  });

  await workoutSession.save();

  await workoutSession.populate([
    { path: 'workoutPlan', select: 'name category level' },
    { path: 'exercises.exercise', select: 'name muscleGroups equipment defaultSets defaultReps' }
  ]);

  res.status(201).json({
    success: true,
    message: 'Workout session started',
    data: {
      workoutSession
    }
  });
}));

// @route   PUT /api/workouts/sessions/:sessionId/exercises/:exerciseIndex/sets
// @desc    Add completed set to exercise
// @access  Private
router.put('/sessions/:sessionId/exercises/:exerciseIndex/sets', [
  body('reps').isNumeric().withMessage('Reps must be a number'),
  body('weight').optional().isNumeric().withMessage('Weight must be a number'),
  body('duration').optional().isNumeric().withMessage('Duration must be a number'),
  body('rpe').optional().isNumeric().custom((value) => {
    if (value < 1 || value > 10) {
      throw new Error('RPE must be between 1 and 10');
    }
    return true;
  })
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { sessionId, exerciseIndex } = req.params;
  const { reps, weight, duration, restTime, rpe, notes } = req.body;

  const workoutSession = await WorkoutSession.findOne({
    _id: sessionId,
    user: req.user._id
  });

  if (!workoutSession) {
    throw new AppError('Workout session not found', 404);
  }

  if (workoutSession.status !== 'in_progress') {
    throw new AppError('Cannot modify completed workout session', 400);
  }

  const exerciseIdx = parseInt(exerciseIndex);
  if (exerciseIdx >= workoutSession.exercises.length) {
    throw new AppError('Invalid exercise index', 400);
  }

  const exercise = workoutSession.exercises[exerciseIdx];
  const setNumber = exercise.completedSets.length + 1;

  const newSet = {
    setNumber,
    reps,
    completedAt: new Date()
  };

  if (weight !== undefined) newSet.weight = weight;
  if (duration !== undefined) newSet.duration = duration;
  if (restTime !== undefined) newSet.restTime = restTime;
  if (rpe !== undefined) newSet.rpe = rpe;
  if (notes) newSet.notes = notes;

  exercise.completedSets.push(newSet);

  // Update session metrics
  workoutSession.totalReps = (workoutSession.totalReps || 0) + reps;
  workoutSession.totalSets = (workoutSession.totalSets || 0) + 1;
  
  if (weight) {
    workoutSession.totalVolume = (workoutSession.totalVolume || 0) + (weight * reps);
  }

  await workoutSession.save();

  res.json({
    success: true,
    message: 'Set completed successfully',
    data: {
      exercise: workoutSession.exercises[exerciseIdx]
    }
  });
}));

// @route   PUT /api/workouts/sessions/:sessionId/complete
// @desc    Complete workout session
// @access  Private
router.put('/sessions/:sessionId/complete', [
  body('energyLevelBefore').optional().isNumeric().custom((value) => {
    if (value < 1 || value > 10) {
      throw new Error('Energy level must be between 1 and 10');
    }
    return true;
  }),
  body('energyLevelAfter').optional().isNumeric().custom((value) => {
    if (value < 1 || value > 10) {
      throw new Error('Energy level must be between 1 and 10');
    }
    return true;
  }),
  body('workoutRating').optional().isNumeric().custom((value) => {
    if (value < 1 || value > 5) {
      throw new Error('Workout rating must be between 1 and 5');
    }
    return true;
  })
], asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const { 
    energyLevelBefore, 
    energyLevelAfter, 
    workoutRating, 
    difficultyRating,
    notes,
    caloriesBurned
  } = req.body;

  const workoutSession = await WorkoutSession.findOne({
    _id: sessionId,
    user: req.user._id
  });

  if (!workoutSession) {
    throw new AppError('Workout session not found', 404);
  }

  if (workoutSession.status === 'completed') {
    throw new AppError('Workout session already completed', 400);
  }

  // Calculate completion percentage
  const totalExercises = workoutSession.exercises.length;
  const completedExercises = workoutSession.exercises.filter(
    ex => ex.completedSets.length > 0
  ).length;
  
  const completionPercentage = Math.round((completedExercises / totalExercises) * 100);

  // Update session
  workoutSession.endTime = new Date();
  workoutSession.duration = Math.round((workoutSession.endTime - workoutSession.startTime) / (1000 * 60)); // in minutes
  workoutSession.status = completionPercentage >= 50 ? 'completed' : 'partially_completed';
  workoutSession.completionPercentage = completionPercentage;
  
  if (energyLevelBefore !== undefined) workoutSession.energyLevelBefore = energyLevelBefore;
  if (energyLevelAfter !== undefined) workoutSession.energyLevelAfter = energyLevelAfter;
  if (workoutRating !== undefined) workoutSession.workoutRating = workoutRating;
  if (difficultyRating !== undefined) workoutSession.difficultyRating = difficultyRating;
  if (notes) workoutSession.notes = notes;
  if (caloriesBurned) workoutSession.caloriesBurned = caloriesBurned;

  await workoutSession.save();

  // Update user's last workout
  await req.user.updateOne({ lastWorkout: new Date() });

  res.json({
    success: true,
    message: 'Workout session completed',
    data: {
      workoutSession
    }
  });
}));

// @route   GET /api/workouts/categories
// @desc    Get workout categories and statistics
// @access  Private
router.get('/categories', asyncHandler(async (req, res) => {
  const categories = [
    'bodybuilding', 'fat_loss', 'yoga', 'pranayama', 'breathing_exercises',
    'cardio', 'strength_training', 'flexibility', 'endurance',
    'home_workout', 'gym_workout', 'outdoor_workout'
  ];

  const categoryStats = await Promise.all(categories.map(async (category) => {
    const exerciseCount = await Exercise.countDocuments({ category, isActive: true });
    const workoutPlanCount = await WorkoutPlan.countDocuments({ category, isActive: true });
    
    return {
      category,
      exerciseCount,
      workoutPlanCount
    };
  }));

  res.json({
    success: true,
    data: {
      categories: categoryStats
    }
  });
}));

module.exports = router;
