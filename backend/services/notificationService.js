const admin = require('firebase-admin');
const { Notification, NotificationTemplate, NotificationPreferences } = require('../models/Notification');
const User = require('../models/User');

class NotificationService {
  constructor() {
    this.isInitialized = false;
  }

  // Initialize Firebase Admin SDK
  initialize() {
    try {
      if (!admin.apps.length) {
        const serviceAccount = {
          type: "service_account",
          project_id: process.env.FIREBASE_PROJECT_ID,
          private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
          private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
          client_email: process.env.FIREBASE_CLIENT_EMAIL,
          client_id: process.env.FIREBASE_CLIENT_ID,
          auth_uri: process.env.FIREBASE_AUTH_URI,
          token_uri: process.env.FIREBASE_TOKEN_URI,
        };

        admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
          projectId: process.env.FIREBASE_PROJECT_ID,
        });
      }
      
      this.isInitialized = true;
      console.log('Firebase Admin SDK initialized successfully');
    } catch (error) {
      console.error('Firebase initialization error:', error);
      this.isInitialized = false;
    }
  }

  // Send push notification to single user
  async sendToUser(userId, notificationData) {
    try {
      const user = await User.findById(userId);
      if (!user || !user.isActive) {
        throw new Error('User not found or inactive');
      }

      // Get user's notification preferences
      const preferences = await NotificationPreferences.findOne({ user: userId });
      if (!preferences || !preferences.globalSettings.pushNotifications) {
        console.log(`Push notifications disabled for user ${userId}`);
        return { success: false, reason: 'Notifications disabled' };
      }

      // Check if user has device tokens
      if (!user.deviceTokens || user.deviceTokens.length === 0) {
        console.log(`No device tokens found for user ${userId}`);
        return { success: false, reason: 'No device tokens' };
      }

      // Create notification record
      const notification = new Notification({
        recipient: userId,
        sender: notificationData.sender,
        type: notificationData.type,
        title: notificationData.title,
        body: notificationData.body,
        icon: notificationData.icon,
        image: notificationData.image,
        data: notificationData.data || {},
        channels: ['push', 'in_app'],
        status: 'pending'
      });

      await notification.save();

      // Prepare FCM message
      const message = {
        notification: {
          title: notificationData.title,
          body: notificationData.body,
        },
        data: {
          notificationId: notification._id.toString(),
          type: notificationData.type,
          ...notificationData.data
        },
        android: {
          notification: {
            icon: notificationData.icon || 'ic_notification',
            color: '#00C851',
            sound: 'default',
            priority: 'high'
          }
        },
        apns: {
          payload: {
            aps: {
              alert: {
                title: notificationData.title,
                body: notificationData.body
              },
              sound: 'default',
              badge: 1
            }
          }
        }
      };

      if (notificationData.image) {
        message.notification.image = notificationData.image;
      }

      // Send to all user's devices
      const tokens = user.deviceTokens.map(device => device.token);
      const results = [];

      if (this.isInitialized && tokens.length > 0) {
        try {
          const response = await admin.messaging().sendMulticast({
            tokens,
            ...message
          });

          // Update notification status
          notification.status = response.failureCount === 0 ? 'delivered' : 'partially_delivered';
          notification.delivery.sentAt = new Date();
          
          if (response.failureCount > 0) {
            notification.delivery.failureReason = 'Some devices failed';
          }

          await notification.save();

          // Remove invalid tokens
          if (response.responses) {
            const invalidTokens = [];
            response.responses.forEach((result, index) => {
              if (!result.success) {
                invalidTokens.push(tokens[index]);
              }
            });

            if (invalidTokens.length > 0) {
              await User.findByIdAndUpdate(userId, {
                $pull: { deviceTokens: { token: { $in: invalidTokens } } }
              });
            }
          }

          results.push({
            success: true,
            successCount: response.successCount,
            failureCount: response.failureCount
          });

        } catch (error) {
          console.error('FCM send error:', error);
          notification.status = 'failed';
          notification.delivery.failureReason = error.message;
          await notification.save();
          
          results.push({ success: false, error: error.message });
        }
      } else {
        // Fallback: just save as in-app notification
        notification.status = 'delivered';
        notification.delivery.sentAt = new Date();
        await notification.save();
        
        results.push({ success: true, fallback: true });
      }

      return { success: true, results, notificationId: notification._id };

    } catch (error) {
      console.error('Send notification error:', error);
      return { success: false, error: error.message };
    }
  }

  // Send notification to multiple users
  async sendToMultipleUsers(userIds, notificationData) {
    const results = [];
    
    for (const userId of userIds) {
      const result = await this.sendToUser(userId, notificationData);
      results.push({ userId, ...result });
    }

    return results;
  }

  // Send notification using template
  async sendUsingTemplate(templateId, userId, variables = {}) {
    try {
      const template = await NotificationTemplate.findById(templateId);
      if (!template || !template.isActive) {
        throw new Error('Template not found or inactive');
      }

      // Replace variables in title and body
      let title = template.title;
      let body = template.body;

      Object.keys(variables).forEach(key => {
        const regex = new RegExp(`{{${key}}}`, 'g');
        title = title.replace(regex, variables[key]);
        body = body.replace(regex, variables[key]);
      });

      const notificationData = {
        type: template.type,
        title,
        body,
        icon: template.icon,
        image: template.image,
        data: variables
      };

      return await this.sendToUser(userId, notificationData);

    } catch (error) {
      console.error('Send template notification error:', error);
      return { success: false, error: error.message };
    }
  }

  // Send workout reminder
  async sendWorkoutReminder(userId, workoutData) {
    const notificationData = {
      type: 'workout_reminder',
      title: '💪 Time for your workout!',
      body: `Your ${workoutData.name} session is scheduled now. Let's get moving!`,
      icon: 'ic_workout',
      data: {
        workoutPlanId: workoutData.workoutPlanId,
        action: 'open_workout'
      }
    };

    return await this.sendToUser(userId, notificationData);
  }

  // Send diet reminder
  async sendDietReminder(userId, mealType) {
    const mealMessages = {
      breakfast: '🌅 Good morning! Time for a healthy breakfast.',
      lunch: '🥗 Lunch time! Don\'t forget to log your meal.',
      dinner: '🍽️ Dinner is served! Make it nutritious.',
      snack: '🍎 Snack time! Choose something healthy.'
    };

    const notificationData = {
      type: 'diet_reminder',
      title: 'Meal Reminder',
      body: mealMessages[mealType] || 'Time for your meal!',
      icon: 'ic_diet',
      data: {
        mealType,
        action: 'open_food_log'
      }
    };

    return await this.sendToUser(userId, notificationData);
  }

  // Send water reminder
  async sendWaterReminder(userId) {
    const notificationData = {
      type: 'water_reminder',
      title: '💧 Stay Hydrated!',
      body: 'Time to drink some water. Your body will thank you!',
      icon: 'ic_water',
      data: {
        action: 'log_water'
      }
    };

    return await this.sendToUser(userId, notificationData);
  }

  // Send achievement notification
  async sendAchievementNotification(userId, achievement) {
    const notificationData = {
      type: 'achievement_earned',
      title: '🏆 Achievement Unlocked!',
      body: `Congratulations! You earned: ${achievement.title}`,
      icon: 'ic_achievement',
      image: achievement.badge,
      data: {
        achievementId: achievement._id,
        action: 'view_achievement'
      }
    };

    return await this.sendToUser(userId, notificationData);
  }

  // Send motivational quote
  async sendMotivationalQuote(userId, quote) {
    const notificationData = {
      type: 'motivational_quote',
      title: '✨ Daily Motivation',
      body: quote,
      icon: 'ic_motivation',
      data: {
        action: 'view_quotes'
      }
    };

    return await this.sendToUser(userId, notificationData);
  }

  // Send trainer message
  async sendTrainerMessage(userId, trainerId, message) {
    const trainer = await User.findById(trainerId);
    
    const notificationData = {
      type: 'trainer_message',
      title: `Message from ${trainer.firstName} ${trainer.lastName}`,
      body: message,
      icon: 'ic_trainer',
      sender: trainerId,
      data: {
        trainerId,
        action: 'open_chat'
      }
    };

    return await this.sendToUser(userId, notificationData);
  }

  // Get user's notifications
  async getUserNotifications(userId, page = 1, limit = 20) {
    const notifications = await Notification.find({ recipient: userId })
      .populate('sender', 'firstName lastName profilePicture')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Notification.countDocuments({ recipient: userId });
    const unreadCount = await Notification.countDocuments({ 
      recipient: userId, 
      'interaction.isRead': false 
    });

    return {
      notifications,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalNotifications: total
      },
      unreadCount
    };
  }

  // Mark notification as read
  async markAsRead(notificationId, userId) {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, recipient: userId },
      { 
        'interaction.isRead': true,
        'interaction.readAt': new Date()
      },
      { new: true }
    );

    return notification;
  }

  // Mark all notifications as read
  async markAllAsRead(userId) {
    await Notification.updateMany(
      { recipient: userId, 'interaction.isRead': false },
      { 
        'interaction.isRead': true,
        'interaction.readAt': new Date()
      }
    );

    return true;
  }
}

module.exports = new NotificationService();
