const express = require('express');
const { body, validationResult } = require('express-validator');
const { FoodItem, Recipe, MealPlan, FoodLog } = require('../models/Diet');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { trainerMiddleware, subscriptionMiddleware } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/diet/food-items
// @desc    Get food items with search and filters
// @access  Private
router.get('/food-items', asyncHandler(async (req, res) => {
  const { 
    search, 
    category, 
    dietaryType, 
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

  if (dietaryType) {
    query.dietaryType = dietaryType;
  }

  const foodItems = await FoodItem.find(query)
    .populate('createdBy', 'firstName lastName')
    .sort({ name: 1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await FoodItem.countDocuments(query);

  res.json({
    success: true,
    data: {
      foodItems,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total
      }
    }
  });
}));

// @route   POST /api/diet/food-items
// @desc    Create new food item (trainers only)
// @access  Private - Trainer
router.post('/food-items', trainerMiddleware, [
  body('name').trim().notEmpty().withMessage('Food name is required'),
  body('category').isIn([
    'grains', 'vegetables', 'fruits', 'dairy', 'meat', 'fish', 'legumes',
    'nuts_seeds', 'oils_fats', 'beverages', 'spices', 'processed', 'others'
  ]).withMessage('Invalid category'),
  body('dietaryType').isIn(['vegetarian', 'non_vegetarian', 'vegan', 'pescatarian'])
    .withMessage('Invalid dietary type'),
  body('servingSize.amount').isNumeric().withMessage('Serving size amount must be a number'),
  body('nutritionPer100g.calories').isNumeric().withMessage('Calories must be a number'),
  body('nutritionPer100g.protein').isNumeric().withMessage('Protein must be a number'),
  body('nutritionPer100g.carbs').isNumeric().withMessage('Carbs must be a number'),
  body('nutritionPer100g.fat').isNumeric().withMessage('Fat must be a number')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const foodItem = new FoodItem({
    ...req.body,
    createdBy: req.user._id
  });

  await foodItem.save();

  await foodItem.populate('createdBy', 'firstName lastName');

  res.status(201).json({
    success: true,
    message: 'Food item created successfully',
    data: {
      foodItem
    }
  });
}));

// @route   GET /api/diet/recipes
// @desc    Get recipes with search and filters
// @access  Private
router.get('/recipes', asyncHandler(async (req, res) => {
  const { 
    search, 
    category, 
    dietaryType, 
    cuisine,
    difficulty,
    maxPrepTime,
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

  if (dietaryType) {
    query.dietaryType = dietaryType;
  }

  if (cuisine) {
    query.cuisine = cuisine;
  }

  if (difficulty) {
    query.difficulty = difficulty;
  }

  if (maxPrepTime) {
    query.prepTime = { $lte: parseInt(maxPrepTime) };
  }

  const recipes = await Recipe.find(query)
    .populate('createdBy', 'firstName lastName')
    .populate('ingredients.foodItem', 'name category nutritionPer100g')
    .sort({ 'rating.average': -1, createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Recipe.countDocuments(query);

  res.json({
    success: true,
    data: {
      recipes,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total
      }
    }
  });
}));

// @route   POST /api/diet/recipes
// @desc    Create new recipe (trainers only)
// @access  Private - Trainer
router.post('/recipes', trainerMiddleware, [
  body('name').trim().notEmpty().withMessage('Recipe name is required'),
  body('category').isIn(['breakfast', 'lunch', 'dinner', 'snack', 'beverage', 'dessert'])
    .withMessage('Invalid category'),
  body('dietaryType').isIn(['vegetarian', 'non_vegetarian', 'vegan', 'pescatarian'])
    .withMessage('Invalid dietary type'),
  body('prepTime').isNumeric().withMessage('Prep time must be a number'),
  body('cookTime').isNumeric().withMessage('Cook time must be a number'),
  body('servings').isNumeric().withMessage('Servings must be a number'),
  body('ingredients').isArray({ min: 1 }).withMessage('At least one ingredient is required')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  // Verify all food items exist
  const foodItemIds = req.body.ingredients.map(ing => ing.foodItem);
  const existingFoodItems = await FoodItem.find({ 
    _id: { $in: foodItemIds },
    isActive: true 
  });

  if (existingFoodItems.length !== foodItemIds.length) {
    throw new AppError('One or more food items not found', 400);
  }

  const recipe = new Recipe({
    ...req.body,
    createdBy: req.user._id
  });

  // Calculate nutrition based on ingredients (simplified)
  // In a real app, you'd have more sophisticated nutrition calculation
  let totalNutrition = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0
  };

  for (const ingredient of req.body.ingredients) {
    const foodItem = existingFoodItems.find(
      item => item._id.toString() === ingredient.foodItem.toString()
    );
    
    if (foodItem) {
      const factor = ingredient.quantity.amount / 100; // Assuming nutrition is per 100g
      totalNutrition.calories += foodItem.nutritionPer100g.calories * factor;
      totalNutrition.protein += foodItem.nutritionPer100g.protein * factor;
      totalNutrition.carbs += foodItem.nutritionPer100g.carbs * factor;
      totalNutrition.fat += foodItem.nutritionPer100g.fat * factor;
      totalNutrition.fiber += (foodItem.nutritionPer100g.fiber || 0) * factor;
    }
  }

  // Divide by servings to get per-serving nutrition
  Object.keys(totalNutrition).forEach(key => {
    totalNutrition[key] = Math.round((totalNutrition[key] / req.body.servings) * 100) / 100;
  });

  recipe.nutrition = totalNutrition;

  await recipe.save();

  await recipe.populate([
    { path: 'createdBy', select: 'firstName lastName' },
    { path: 'ingredients.foodItem', select: 'name category nutritionPer100g' }
  ]);

  res.status(201).json({
    success: true,
    message: 'Recipe created successfully',
    data: {
      recipe
    }
  });
}));

// @route   GET /api/diet/meal-plans
// @desc    Get meal plans
// @access  Private
router.get('/meal-plans', asyncHandler(async (req, res) => {
  const { 
    dietaryType, 
    fitnessGoal, 
    duration,
    page = 1, 
    limit = 20 
  } = req.query;

  const query = { isActive: true };

  if (dietaryType) {
    query.dietaryType = dietaryType;
  }

  if (fitnessGoal) {
    query.fitnessGoal = fitnessGoal;
  }

  if (duration) {
    query.duration = parseInt(duration);
  }

  const mealPlans = await MealPlan.find(query)
    .populate('createdBy', 'firstName lastName')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await MealPlan.countDocuments(query);

  res.json({
    success: true,
    data: {
      mealPlans,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total
      }
    }
  });
}));

// @route   POST /api/diet/meal-plans
// @desc    Create meal plan (trainers only)
// @access  Private - Trainer
router.post('/meal-plans', trainerMiddleware, subscriptionMiddleware('premium'), [
  body('name').trim().notEmpty().withMessage('Meal plan name is required'),
  body('dietaryType').isIn(['vegetarian', 'non_vegetarian', 'vegan', 'pescatarian'])
    .withMessage('Invalid dietary type'),
  body('fitnessGoal').isIn(['fat_loss', 'muscle_gain', 'maintenance', 'strength', 'endurance'])
    .withMessage('Invalid fitness goal'),
  body('duration').isNumeric().withMessage('Duration must be a number')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const mealPlan = new MealPlan({
    ...req.body,
    createdBy: req.user._id
  });

  await mealPlan.save();

  await mealPlan.populate('createdBy', 'firstName lastName');

  res.status(201).json({
    success: true,
    message: 'Meal plan created successfully',
    data: {
      mealPlan
    }
  });
}));

// @route   GET /api/diet/food-log
// @desc    Get user's food log
// @access  Private
router.get('/food-log', asyncHandler(async (req, res) => {
  const { date, startDate, endDate } = req.query;
  const userId = req.user._id;

  let query = { user: userId };

  if (date) {
    const logDate = new Date(date);
    const nextDay = new Date(logDate);
    nextDay.setDate(nextDay.getDate() + 1);
    
    query.date = {
      $gte: logDate,
      $lt: nextDay
    };
  } else if (startDate && endDate) {
    query.date = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  } else {
    // Default to today
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    query.date = {
      $gte: today,
      $lt: tomorrow
    };
  }

  const foodLogs = await FoodLog.find(query)
    .populate('meals.breakfast.recipe', 'name images nutrition')
    .populate('meals.breakfast.foodItem', 'name nutritionPer100g')
    .populate('meals.lunch.recipe', 'name images nutrition')
    .populate('meals.lunch.foodItem', 'name nutritionPer100g')
    .populate('meals.dinner.recipe', 'name images nutrition')
    .populate('meals.dinner.foodItem', 'name nutritionPer100g')
    .populate('meals.morningSnack.recipe', 'name images nutrition')
    .populate('meals.morningSnack.foodItem', 'name nutritionPer100g')
    .populate('meals.eveningSnack.recipe', 'name images nutrition')
    .populate('meals.eveningSnack.foodItem', 'name nutritionPer100g')
    .sort({ date: -1 });

  res.json({
    success: true,
    data: {
      foodLogs
    }
  });
}));

// @route   POST /api/diet/food-log
// @desc    Log food intake
// @access  Private
router.post('/food-log', [
  body('date').isISO8601().withMessage('Valid date is required'),
  body('mealType').isIn(['breakfast', 'lunch', 'dinner', 'morningSnack', 'eveningSnack'])
    .withMessage('Invalid meal type'),
  body('quantity.amount').isNumeric().withMessage('Quantity amount must be a number'),
  body('quantity.unit').notEmpty().withMessage('Quantity unit is required')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { date, mealType, recipe, foodItem, quantity, notes } = req.body;
  const userId = req.user._id;

  if (!recipe && !foodItem) {
    throw new AppError('Either recipe or foodItem must be provided', 400);
  }

  // Calculate calories (simplified)
  let calories = 0;
  if (recipe) {
    const recipeData = await Recipe.findById(recipe);
    if (!recipeData) {
      throw new AppError('Recipe not found', 404);
    }
    calories = Math.round((recipeData.nutrition.calories * quantity.amount) / 100);
  } else if (foodItem) {
    const foodItemData = await FoodItem.findById(foodItem);
    if (!foodItemData) {
      throw new AppError('Food item not found', 404);
    }
    calories = Math.round((foodItemData.nutritionPer100g.calories * quantity.amount) / 100);
  }

  // Find or create food log for the date
  const logDate = new Date(date);
  const nextDay = new Date(logDate);
  nextDay.setDate(nextDay.getDate() + 1);

  let foodLog = await FoodLog.findOne({
    user: userId,
    date: {
      $gte: logDate,
      $lt: nextDay
    }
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
      totalNutrition: {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0
      }
    });
  }

  // Add meal entry
  const mealEntry = {
    quantity,
    calories,
    loggedAt: new Date()
  };

  if (recipe) {
    mealEntry.recipe = recipe;
  }
  if (foodItem) {
    mealEntry.foodItem = foodItem;
  }
  if (notes) {
    mealEntry.notes = notes;
  }

  foodLog.meals[mealType].push(mealEntry);

  // Update total nutrition (simplified)
  foodLog.totalNutrition.calories += calories;

  await foodLog.save();

  await foodLog.populate([
    { path: `meals.${mealType}.recipe`, select: 'name images nutrition' },
    { path: `meals.${mealType}.foodItem`, select: 'name nutritionPer100g' }
  ]);

  res.status(201).json({
    success: true,
    message: 'Food logged successfully',
    data: {
      foodLog
    }
  });
}));

// @route   PUT /api/diet/food-log/:logId/water
// @desc    Update water intake
// @access  Private
router.put('/food-log/:logId/water', [
  body('amount').isNumeric().withMessage('Water amount must be a number')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { logId } = req.params;
  const { amount } = req.body;
  const userId = req.user._id;

  const foodLog = await FoodLog.findOne({ _id: logId, user: userId });
  
  if (!foodLog) {
    throw new AppError('Food log not found', 404);
  }

  foodLog.waterIntake.logs.push({
    amount,
    time: new Date()
  });

  foodLog.waterIntake.consumed += amount;

  await foodLog.save();

  res.json({
    success: true,
    message: 'Water intake updated successfully',
    data: {
      waterIntake: foodLog.waterIntake
    }
  });
}));

module.exports = router;
