const cron = require('node-cron');
const User = require('../models/User');
const { NotificationPreferences } = require('../models/Notification');
const { HabitTracking } = require('../models/Progress');
const NotificationService = require('./notificationService');

class ScheduleService {
  constructor() {
    this.jobs = new Map();
    this.isInitialized = false;
  }

  // Initialize all scheduled tasks
  initialize() {
    try {
      this.scheduleWorkoutReminders();
      this.scheduleDietReminders();
      this.scheduleWaterReminders();
      this.scheduleMotivationalQuotes();
      this.scheduleWeeklyProgressReports();
      this.scheduleMonthlyGoalReviews();
      this.scheduleHabitReminders();
      
      this.isInitialized = true;
      console.log('Schedule Service initialized successfully');
    } catch (error) {
      console.error('Schedule Service initialization error:', error);
      this.isInitialized = false;
    }
  }

  // Schedule workout reminders
  scheduleWorkoutReminders() {
    // Check every hour for workout reminders
    const job = cron.schedule('0 * * * *', async () => {
      try {
        await this.sendWorkoutReminders();
      } catch (error) {
        console.error('Workout reminder job error:', error);
      }
    }, {
      scheduled: false
    });

    this.jobs.set('workoutReminders', job);
    job.start();
  }

  // Schedule diet reminders
  scheduleDietReminders() {
    // Check every 30 minutes for meal reminders
    const job = cron.schedule('*/30 * * * *', async () => {
      try {
        await this.sendDietReminders();
      } catch (error) {
        console.error('Diet reminder job error:', error);
      }
    }, {
      scheduled: false
    });

    this.jobs.set('dietReminders', job);
    job.start();
  }

  // Schedule water reminders
  scheduleWaterReminders() {
    // Check every 15 minutes for water reminders
    const job = cron.schedule('*/15 * * * *', async () => {
      try {
        await this.sendWaterReminders();
      } catch (error) {
        console.error('Water reminder job error:', error);
      }
    }, {
      scheduled: false
    });

    this.jobs.set('waterReminders', job);
    job.start();
  }

  // Schedule motivational quotes
  scheduleMotivationalQuotes() {
    // Send daily motivational quotes at 7 AM
    const job = cron.schedule('0 7 * * *', async () => {
      try {
        await this.sendMotivationalQuotes();
      } catch (error) {
        console.error('Motivational quotes job error:', error);
      }
    }, {
      scheduled: false
    });

    this.jobs.set('motivationalQuotes', job);
    job.start();
  }

  // Schedule weekly progress reports
  scheduleWeeklyProgressReports() {
    // Send every Sunday at 6 PM
    const job = cron.schedule('0 18 * * 0', async () => {
      try {
        await this.sendWeeklyProgressReports();
      } catch (error) {
        console.error('Weekly progress reports job error:', error);
      }
    }, {
      scheduled: false
    });

    this.jobs.set('weeklyReports', job);
    job.start();
  }

  // Schedule monthly goal reviews
  scheduleMonthlyGoalReviews() {
    // Send on the 1st of every month at 9 AM
    const job = cron.schedule('0 9 1 * *', async () => {
      try {
        await this.sendMonthlyGoalReviews();
      } catch (error) {
        console.error('Monthly goal reviews job error:', error);
      }
    }, {
      scheduled: false
    });

    this.jobs.set('monthlyReviews', job);
    job.start();
  }

  // Schedule habit reminders
  scheduleHabitReminders() {
    // Check every hour for habit reminders
    const job = cron.schedule('0 * * * *', async () => {
      try {
        await this.sendHabitReminders();
      } catch (error) {
        console.error('Habit reminders job error:', error);
      }
    }, {
      scheduled: false
    });

    this.jobs.set('habitReminders', job);
    job.start();
  }

  // Send workout reminders based on user preferences
  async sendWorkoutReminders() {
    const currentHour = new Date().getHours();
    const currentDay = new Date().getDay(); // 0 = Sunday, 1 = Monday, etc.

    // Find users who should receive workout reminders at this time
    const users = await User.find({
      isActive: true,
      role: 'user'
    }).populate({
      path: 'notificationPreferences',
      match: {
        'preferences.workoutReminders.enabled': true,
        'preferences.workoutReminders.daysOfWeek': currentDay
      }
    });

    for (const user of users) {
      try {
        const preferences = await NotificationPreferences.findOne({ user: user._id });
        
        if (!preferences?.preferences?.workoutReminders?.enabled) continue;

        const workoutTime = preferences.preferences.workoutReminders.time;
        if (!workoutTime) continue;

        const [hour, minute] = workoutTime.split(':').map(Number);
        
        // Check if current time matches user's workout time (within 1 hour window)
        if (currentHour === hour) {
          const workoutData = {
            name: this.getWorkoutTypeForUser(user),
            workoutPlanId: null // Would be actual plan ID in real implementation
          };

          await NotificationService.sendWorkoutReminder(user._id, workoutData);
        }
      } catch (error) {
        console.error(`Error sending workout reminder to user ${user._id}:`, error);
      }
    }
  }

  // Send diet reminders
  async sendDietReminders() {
    const currentTime = new Date();
    const currentHour = currentTime.getHours();
    const currentMinute = currentTime.getMinutes();

    // Define meal time windows
    const mealTimes = {
      breakfast: { start: 6, end: 10 },
      lunch: { start: 11, end: 15 },
      dinner: { start: 17, end: 21 },
      snack: { start: 15, end: 17 }
    };

    const users = await User.find({
      isActive: true,
      role: 'user'
    });

    for (const user of users) {
      try {
        const preferences = await NotificationPreferences.findOne({ user: user._id });
        
        if (!preferences?.preferences?.dietReminders?.enabled) continue;

        const mealPreferences = preferences.preferences.dietReminders.mealTimes;

        for (const [mealType, timeWindow] of Object.entries(mealTimes)) {
          const mealTime = mealPreferences?.[mealType];
          
          if (mealTime) {
            const [mealHour, mealMinute] = mealTime.split(':').map(Number);
            
            // Send reminder if current time matches meal time (±15 minutes)
            if (Math.abs(currentHour - mealHour) <= 0 && 
                Math.abs(currentMinute - mealMinute) <= 15) {
              await NotificationService.sendDietReminder(user._id, mealType);
            }
          } else if (currentHour >= timeWindow.start && currentHour <= timeWindow.end) {
            // Fallback to time windows if specific times not set
            // Only send once per meal window
            const lastSent = user.lastDietReminder?.[mealType];
            const today = new Date().toDateString();
            
            if (!lastSent || lastSent !== today) {
              await NotificationService.sendDietReminder(user._id, mealType);
              
              // Update last sent time
              await User.findByIdAndUpdate(user._id, {
                [`lastDietReminder.${mealType}`]: today
              });
            }
          }
        }
      } catch (error) {
        console.error(`Error sending diet reminder to user ${user._id}:`, error);
      }
    }
  }

  // Send water reminders
  async sendWaterReminders() {
    const currentTime = new Date();
    const currentHour = currentTime.getHours();

    const users = await User.find({
      isActive: true,
      role: 'user'
    });

    for (const user of users) {
      try {
        const preferences = await NotificationPreferences.findOne({ user: user._id });
        
        if (!preferences?.preferences?.waterReminders?.enabled) continue;

        const waterPrefs = preferences.preferences.waterReminders;
        const startHour = parseInt(waterPrefs.startTime?.split(':')[0] || '8');
        const endHour = parseInt(waterPrefs.endTime?.split(':')[0] || '22');
        const interval = waterPrefs.interval || 120; // Default 2 hours

        // Check if current time is within user's awake hours
        if (currentHour >= startHour && currentHour <= endHour) {
          // Check if enough time has passed since last reminder
          const lastReminder = user.lastWaterReminder;
          const timeSinceLastReminder = lastReminder ? 
            (currentTime - new Date(lastReminder)) / (1000 * 60) : interval + 1;

          if (timeSinceLastReminder >= interval) {
            await NotificationService.sendWaterReminder(user._id);
            
            // Update last reminder time
            await User.findByIdAndUpdate(user._id, {
              lastWaterReminder: currentTime
            });
          }
        }
      } catch (error) {
        console.error(`Error sending water reminder to user ${user._id}:`, error);
      }
    }
  }

  // Send motivational quotes
  async sendMotivationalQuotes() {
    const quotes = [
      "Your body can do it. It's your mind you need to convince.",
      "The only bad workout is the one that didn't happen.",
      "Fitness is not about being better than someone else. It's about being better than you used to be.",
      "Don't wish for it, work for it.",
      "The groundwork for all happiness is good health.",
      "Take care of your body. It's the only place you have to live.",
      "Success starts with self-discipline.",
      "Every workout is progress, no matter how small.",
      "Your health is an investment, not an expense.",
      "Strong is the new beautiful."
    ];

    const users = await User.find({
      isActive: true,
      role: 'user'
    });

    for (const user of users) {
      try {
        const preferences = await NotificationPreferences.findOne({ user: user._id });
        
        if (!preferences?.preferences?.motivationalQuotes?.enabled) continue;

        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
        await NotificationService.sendMotivationalQuote(user._id, randomQuote);
      } catch (error) {
        console.error(`Error sending motivational quote to user ${user._id}:`, error);
      }
    }
  }

  // Send weekly progress reports
  async sendWeeklyProgressReports() {
    const users = await User.find({
      isActive: true,
      role: 'user'
    });

    for (const user of users) {
      try {
        const preferences = await NotificationPreferences.findOne({ user: user._id });
        
        if (!preferences?.preferences?.progressUpdates?.enabled) continue;
        if (preferences.preferences.progressUpdates.frequency !== 'weekly') continue;

        // Generate weekly summary (simplified)
        const workoutCount = 4; // Would calculate from actual data
        const caloriesBurned = 1200; // Would calculate from actual data
        
        const message = `Weekly Summary: ${workoutCount} workouts completed, ${caloriesBurned} calories burned. Keep up the great work!`;

        const notificationData = {
          type: 'progress_update',
          title: '📊 Weekly Progress Report',
          body: message,
          icon: 'ic_progress',
          data: {
            action: 'view_progress'
          }
        };

        await NotificationService.sendToUser(user._id, notificationData);
      } catch (error) {
        console.error(`Error sending weekly report to user ${user._id}:`, error);
      }
    }
  }

  // Send monthly goal reviews
  async sendMonthlyGoalReviews() {
    const users = await User.find({
      isActive: true,
      role: 'user'
    });

    for (const user of users) {
      try {
        const notificationData = {
          type: 'goal_deadline',
          title: '🎯 Monthly Goal Review',
          body: 'Time to review your goals and set new ones for this month!',
          icon: 'ic_goals',
          data: {
            action: 'view_goals'
          }
        };

        await NotificationService.sendToUser(user._id, notificationData);
      } catch (error) {
        console.error(`Error sending monthly review to user ${user._id}:`, error);
      }
    }
  }

  // Send habit reminders
  async sendHabitReminders() {
    const currentTime = new Date();
    const currentHour = currentTime.getHours();
    const currentMinute = currentTime.getMinutes();

    const habits = await HabitTracking.find({
      isActive: true,
      isReminderEnabled: true
    }).populate('user');

    for (const habit of habits) {
      try {
        if (!habit.user || !habit.user.isActive) continue;

        const reminderTime = habit.reminderTime;
        if (!reminderTime) continue;

        const [reminderHour, reminderMinute] = reminderTime.split(':').map(Number);

        // Check if current time matches reminder time (±5 minutes)
        if (Math.abs(currentHour - reminderHour) <= 0 && 
            Math.abs(currentMinute - reminderMinute) <= 5) {

          const notificationData = {
            type: 'habit_reminder',
            title: '⏰ Habit Reminder',
            body: `Time for your ${habit.title} habit!`,
            icon: 'ic_habit',
            data: {
              habitId: habit._id,
              action: 'log_habit'
            }
          };

          await NotificationService.sendToUser(habit.user._id, notificationData);
        }
      } catch (error) {
        console.error(`Error sending habit reminder for habit ${habit._id}:`, error);
      }
    }
  }

  // Helper method to determine workout type for user
  getWorkoutTypeForUser(user) {
    const workoutTypes = {
      'fat_loss': 'Fat Loss Workout',
      'muscle_gain': 'Muscle Building Workout',
      'strength': 'Strength Training',
      'endurance': 'Endurance Training',
      'flexibility': 'Flexibility Session',
      'maintenance': 'Maintenance Workout'
    };

    return workoutTypes[user.fitnessGoal] || 'Workout Session';
  }

  // Stop all scheduled jobs
  stopAll() {
    this.jobs.forEach((job, name) => {
      job.stop();
      console.log(`Stopped job: ${name}`);
    });
    this.jobs.clear();
    this.isInitialized = false;
  }

  // Restart all jobs
  restart() {
    this.stopAll();
    this.initialize();
  }

  // Get job status
  getStatus() {
    const status = {};
    this.jobs.forEach((job, name) => {
      status[name] = {
        running: job.running || false,
        scheduled: job.scheduled || false
      };
    });
    
    return {
      initialized: this.isInitialized,
      totalJobs: this.jobs.size,
      jobs: status
    };
  }
}

module.exports = new ScheduleService();
