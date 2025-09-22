const mongoose = require('mongoose');

// Nutrition information schema
const nutritionSchema = new mongoose.Schema({
  calories: { type: Number, required: true },
  protein: { type: Number, required: true }, // in grams
  carbs: { type: Number, required: true }, // in grams
  fat: { type: Number, required: true }, // in grams
  fiber: { type: Number, default: 0 }, // in grams
  sugar: { type: Number, default: 0 }, // in grams
  sodium: { type: Number, default: 0 }, // in mg
  cholesterol: { type: Number, default: 0 }, // in mg
  vitamins: {
    vitaminA: { type: Number, default: 0 }, // in mcg
    vitaminC: { type: Number, default: 0 }, // in mg
    vitaminD: { type: Number, default: 0 }, // in mcg
    vitaminE: { type: Number, default: 0 }, // in mg
    vitaminK: { type: Number, default: 0 }, // in mcg
    vitaminB12: { type: Number, default: 0 }, // in mcg
    folate: { type: Number, default: 0 } // in mcg
  },
  minerals: {
    calcium: { type: Number, default: 0 }, // in mg
    iron: { type: Number, default: 0 }, // in mg
    magnesium: { type: Number, default: 0 }, // in mg
    phosphorus: { type: Number, default: 0 }, // in mg
    potassium: { type: Number, default: 0 }, // in mg
    zinc: { type: Number, default: 0 } // in mg
  }
}, { _id: false });

// Food item schema
const foodItemSchema = new mongoose.Schema({
  name: {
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
    enum: [
      'grains', 'vegetables', 'fruits', 'dairy', 'meat', 'fish', 'legumes', 
      'nuts_seeds', 'oils_fats', 'beverages', 'spices', 'processed', 'others'
    ],
    required: true
  },
  dietaryType: {
    type: String,
    enum: ['vegetarian', 'non_vegetarian', 'vegan', 'pescatarian'],
    required: true
  },
  servingSize: {
    amount: { type: Number, required: true },
    unit: { 
      type: String, 
      enum: ['grams', 'ml', 'piece', 'cup', 'tablespoon', 'teaspoon', 'slice'],
      required: true 
    }
  },
  nutritionPer100g: nutritionSchema,
  image: String, // Cloudinary URL
  tags: [String], // e.g., ['high-protein', 'low-carb', 'gluten-free']
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Recipe schema
const recipeSchema = new mongoose.Schema({
  name: {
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
    enum: ['breakfast', 'lunch', 'dinner', 'snack', 'beverage', 'dessert'],
    required: true
  },
  dietaryType: {
    type: String,
    enum: ['vegetarian', 'non_vegetarian', 'vegan', 'pescatarian'],
    required: true
  },
  cuisine: {
    type: String,
    enum: ['indian', 'chinese', 'continental', 'mediterranean', 'mexican', 'thai', 'others'],
    default: 'indian'
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  prepTime: { type: Number, required: true }, // in minutes
  cookTime: { type: Number, required: true }, // in minutes
  servings: { type: Number, required: true },
  
  ingredients: [{
    foodItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FoodItem',
      required: true
    },
    quantity: {
      amount: { type: Number, required: true },
      unit: { 
        type: String, 
        enum: ['grams', 'ml', 'piece', 'cup', 'tablespoon', 'teaspoon', 'slice'],
        required: true 
      }
    },
    notes: String // e.g., "chopped", "diced", "optional"
  }],
  
  instructions: [{
    step: { type: Number, required: true },
    instruction: { type: String, required: true },
    time: Number, // optional time for this step in minutes
    image: String // optional image for this step
  }],
  
  nutrition: nutritionSchema,
  
  images: [String], // Cloudinary URLs
  video: String, // Cloudinary video URL
  
  tags: [String], // e.g., ['quick', 'high-protein', 'post-workout']
  
  rating: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count: { type: Number, default: 0 }
  },
  
  tips: [String],
  variations: [String],
  
  isActive: {
    type: Boolean,
    default: true
  },
  
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Meal plan schema
const mealPlanSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  type: {
    type: String,
    enum: ['template', 'custom'],
    default: 'template'
  },
  dietaryType: {
    type: String,
    enum: ['vegetarian', 'non_vegetarian', 'vegan', 'pescatarian'],
    required: true
  },
  fitnessGoal: {
    type: String,
    enum: ['fat_loss', 'muscle_gain', 'maintenance', 'strength', 'endurance'],
    required: true
  },
  duration: { type: Number, required: true }, // in days
  
  dailyMeals: [{
    day: { type: Number, required: true }, // 1-7 for weekly, 1-30 for monthly
    meals: {
      breakfast: [{
        recipe: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Recipe'
        },
        foodItem: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'FoodItem'
        },
        quantity: {
          amount: Number,
          unit: String
        },
        calories: Number
      }],
      morningSnack: [{
        recipe: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Recipe'
        },
        foodItem: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'FoodItem'
        },
        quantity: {
          amount: Number,
          unit: String
        },
        calories: Number
      }],
      lunch: [{
        recipe: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Recipe'
        },
        foodItem: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'FoodItem'
        },
        quantity: {
          amount: Number,
          unit: String
        },
        calories: Number
      }],
      eveningSnack: [{
        recipe: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Recipe'
        },
        foodItem: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'FoodItem'
        },
        quantity: {
          amount: Number,
          unit: String
        },
        calories: Number
      }],
      dinner: [{
        recipe: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Recipe'
        },
        foodItem: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'FoodItem'
        },
        quantity: {
          amount: Number,
          unit: String
        },
        calories: Number
      }]
    },
    totalNutrition: nutritionSchema
  }],
  
  totalNutrition: {
    dailyAverage: nutritionSchema,
    weeklyTotal: nutritionSchema
  },
  
  guidelines: [String],
  restrictions: [String],
  
  isActive: {
    type: Boolean,
    default: true
  },
  
  assignedUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// User's daily food log schema
const foodLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  meals: {
    breakfast: [{
      recipe: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Recipe'
      },
      foodItem: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FoodItem'
      },
      quantity: {
        amount: { type: Number, required: true },
        unit: { type: String, required: true }
      },
      calories: { type: Number, required: true },
      loggedAt: { type: Date, default: Date.now }
    }],
    morningSnack: [{
      recipe: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Recipe'
      },
      foodItem: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FoodItem'
      },
      quantity: {
        amount: { type: Number, required: true },
        unit: { type: String, required: true }
      },
      calories: { type: Number, required: true },
      loggedAt: { type: Date, default: Date.now }
    }],
    lunch: [{
      recipe: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Recipe'
      },
      foodItem: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FoodItem'
      },
      quantity: {
        amount: { type: Number, required: true },
        unit: { type: String, required: true }
      },
      calories: { type: Number, required: true },
      loggedAt: { type: Date, default: Date.now }
    }],
    eveningSnack: [{
      recipe: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Recipe'
      },
      foodItem: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FoodItem'
      },
      quantity: {
        amount: { type: Number, required: true },
        unit: { type: String, required: true }
      },
      calories: { type: Number, required: true },
      loggedAt: { type: Date, default: Date.now }
    }],
    dinner: [{
      recipe: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Recipe'
      },
      foodItem: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FoodItem'
      },
      quantity: {
        amount: { type: Number, required: true },
        unit: { type: String, required: true }
      },
      calories: { type: Number, required: true },
      loggedAt: { type: Date, default: Date.now }
    }]
  },
  totalNutrition: nutritionSchema,
  waterIntake: {
    target: { type: Number, default: 2000 }, // in ml
    consumed: { type: Number, default: 0 }, // in ml
    logs: [{
      amount: Number, // in ml
      time: { type: Date, default: Date.now }
    }]
  },
  notes: String,
  moodAfterMeals: {
    type: String,
    enum: ['excellent', 'good', 'okay', 'tired', 'bloated', 'hungry']
  },
  adherenceScore: {
    type: Number,
    min: 0,
    max: 100
  }
}, {
  timestamps: true
});

// Indexes for better performance
foodItemSchema.index({ name: 'text', description: 'text' });
foodItemSchema.index({ category: 1, dietaryType: 1 });
foodItemSchema.index({ createdBy: 1 });

recipeSchema.index({ name: 'text', description: 'text' });
recipeSchema.index({ category: 1, dietaryType: 1, cuisine: 1 });
recipeSchema.index({ 'rating.average': -1 });
recipeSchema.index({ createdBy: 1 });

mealPlanSchema.index({ dietaryType: 1, fitnessGoal: 1 });
mealPlanSchema.index({ assignedUsers: 1 });
mealPlanSchema.index({ createdBy: 1 });

foodLogSchema.index({ user: 1, date: -1 });
foodLogSchema.index({ date: -1 });

// Create models
const FoodItem = mongoose.model('FoodItem', foodItemSchema);
const Recipe = mongoose.model('Recipe', recipeSchema);
const MealPlan = mongoose.model('MealPlan', mealPlanSchema);
const FoodLog = mongoose.model('FoodLog', foodLogSchema);

module.exports = {
  FoodItem,
  Recipe,
  MealPlan,
  FoodLog
};
