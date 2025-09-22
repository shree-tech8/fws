const express = require('express');
const { body, validationResult } = require('express-validator');
const { Notification, NotificationPreferences, NotificationTemplate } = require('../models/Notification');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { trainerMiddleware, adminMiddleware } = require('../middleware/auth');
const NotificationService = require('../services/notificationService');

const router = express.Router();

// @route   GET /api/notifications
// @desc    Get user's notifications
// @access  Private
router.get('/', asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status, type } = req.query;
  const userId = req.user._id;

  const result = await NotificationService.getUserNotifications(userId, page, limit);

  res.json({
    success: true,
    data: result
  });
}));

// @route   PUT /api/notifications/:notificationId/read
// @desc    Mark notification as read
// @access  Private
router.put('/:notificationId/read', asyncHandler(async (req, res) => {
  const { notificationId } = req.params;
  const userId = req.user._id;

  const notification = await NotificationService.markAsRead(notificationId, userId);

  if (!notification) {
    throw new AppError('Notification not found', 404);
  }

  res.json({
    success: true,
    message: 'Notification marked as read',
    data: {
      notification
    }
  });
}));

// @route   PUT /api/notifications/read-all
// @desc    Mark all notifications as read
// @access  Private
router.put('/read-all', asyncHandler(async (req, res) => {
  const userId = req.user._id;

  await NotificationService.markAllAsRead(userId);

  res.json({
    success: true,
    message: 'All notifications marked as read'
  });
}));

// @route   GET /api/notifications/preferences
// @desc    Get user's notification preferences
// @access  Private
router.get('/preferences', asyncHandler(async (req, res) => {
  const userId = req.user._id;

  let preferences = await NotificationPreferences.findOne({ user: userId });

  if (!preferences) {
    // Create default preferences if they don't exist
    preferences = new NotificationPreferences({ user: userId });
    await preferences.save();
  }

  res.json({
    success: true,
    data: {
      preferences
    }
  });
}));

// @route   PUT /api/notifications/preferences
// @desc    Update user's notification preferences
// @access  Private
router.put('/preferences', asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const updates = req.body;

  let preferences = await NotificationPreferences.findOne({ user: userId });

  if (!preferences) {
    preferences = new NotificationPreferences({ user: userId });
  }

  // Update preferences
  Object.keys(updates).forEach(key => {
    if (key !== 'user' && key !== '_id') {
      preferences[key] = updates[key];
    }
  });

  await preferences.save();

  res.json({
    success: true,
    message: 'Notification preferences updated successfully',
    data: {
      preferences
    }
  });
}));

// @route   POST /api/notifications/send
// @desc    Send notification to user (trainers only)
// @access  Private - Trainer
router.post('/send', trainerMiddleware, [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('body').trim().notEmpty().withMessage('Body is required'),
  body('type').isIn([
    'trainer_message', 'workout_reminder', 'diet_reminder', 'goal_deadline',
    'achievement_earned', 'motivational_quote', 'progress_update', 'custom'
  ]).withMessage('Invalid notification type')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { userId, title, body, type, icon, image, data } = req.body;

  // Check if trainer has access to this user
  if (req.user.role === 'trainer' && 
      !req.user.trainerInfo.clients.includes(userId)) {
    throw new AppError('You can only send notifications to your clients', 403);
  }

  const notificationData = {
    sender: req.user._id,
    type,
    title,
    body,
    icon,
    image,
    data: data || {}
  };

  const result = await NotificationService.sendToUser(userId, notificationData);

  if (result.success) {
    res.status(201).json({
      success: true,
      message: 'Notification sent successfully',
      data: result
    });
  } else {
    res.status(400).json({
      success: false,
      message: 'Failed to send notification',
      error: result.error
    });
  }
}));

// @route   POST /api/notifications/broadcast
// @desc    Broadcast notification to multiple users (admin only)
// @access  Private - Admin
router.post('/broadcast', adminMiddleware, [
  body('userIds').isArray({ min: 1 }).withMessage('At least one user ID is required'),
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('body').trim().notEmpty().withMessage('Body is required'),
  body('type').isIn([
    'system', 'announcement', 'update', 'marketing', 'maintenance'
  ]).withMessage('Invalid broadcast type')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { userIds, title, body, type, icon, image, data } = req.body;

  const notificationData = {
    sender: req.user._id,
    type,
    title,
    body,
    icon,
    image,
    data: data || {}
  };

  const results = await NotificationService.sendToMultipleUsers(userIds, notificationData);

  const successCount = results.filter(r => r.success).length;
  const failureCount = results.length - successCount;

  res.status(201).json({
    success: true,
    message: `Broadcast sent: ${successCount} successful, ${failureCount} failed`,
    data: {
      results,
      summary: {
        total: results.length,
        successful: successCount,
        failed: failureCount
      }
    }
  });
}));

// @route   POST /api/notifications/test
// @desc    Send test notification (admin only)
// @access  Private - Admin
router.post('/test', adminMiddleware, [
  body('deviceToken').notEmpty().withMessage('Device token is required')
], asyncHandler(async (req, res) => {
  const { deviceToken } = req.body;

  const notificationData = {
    type: 'test',
    title: 'Test Notification',
    body: 'This is a test notification from Fitness with Shree',
    icon: 'ic_test',
    data: {
      test: true,
      timestamp: new Date().toISOString()
    }
  };

  // For test notifications, we'll send directly to the device token
  // without saving to database
  try {
    if (NotificationService.isInitialized) {
      const admin = require('firebase-admin');
      
      const message = {
        token: deviceToken,
        notification: {
          title: notificationData.title,
          body: notificationData.body
        },
        data: {
          type: notificationData.type,
          test: 'true'
        }
      };

      const response = await admin.messaging().send(message);

      res.json({
        success: true,
        message: 'Test notification sent successfully',
        data: {
          messageId: response
        }
      });
    } else {
      res.json({
        success: false,
        message: 'Firebase not initialized - notification would be saved as in-app only'
      });
    }
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Failed to send test notification',
      error: error.message
    });
  }
}));

// @route   GET /api/notifications/templates
// @desc    Get notification templates (admin/trainer only)
// @access  Private - Trainer/Admin
router.get('/templates', trainerMiddleware, asyncHandler(async (req, res) => {
  const { type, category, page = 1, limit = 20 } = req.query;

  const query = { isActive: true };

  if (type) {
    query.type = type;
  }

  if (category) {
    query.category = category;
  }

  const templates = await NotificationTemplate.find(query)
    .populate('createdBy', 'firstName lastName')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await NotificationTemplate.countDocuments(query);

  res.json({
    success: true,
    data: {
      templates,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalTemplates: total
      }
    }
  });
}));

// @route   POST /api/notifications/templates
// @desc    Create notification template (admin only)
// @access  Private - Admin
router.post('/templates', adminMiddleware, [
  body('name').trim().notEmpty().withMessage('Template name is required'),
  body('type').isIn([
    'workout_reminder', 'diet_reminder', 'water_reminder', 'weigh_in_reminder',
    'goal_deadline', 'achievement_earned', 'new_content', 'motivational_quote',
    'progress_update', 'trainer_message', 'community_update', 'subscription_expiry',
    'payment_reminder', 'welcome', 'onboarding', 'habit_reminder', 'sleep_reminder',
    'supplement_reminder', 'meal_prep_reminder', 'workout_plan_complete',
    'diet_plan_update', 'measurement_reminder', 'custom'
  ]).withMessage('Invalid notification type'),
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('body').trim().notEmpty().withMessage('Body is required'),
  body('category').isIn(['reminder', 'achievement', 'update', 'social', 'system', 'marketing'])
    .withMessage('Invalid category')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const template = new NotificationTemplate({
    ...req.body,
    createdBy: req.user._id
  });

  await template.save();

  await template.populate('createdBy', 'firstName lastName');

  res.status(201).json({
    success: true,
    message: 'Notification template created successfully',
    data: {
      template
    }
  });
}));

// @route   POST /api/notifications/template/:templateId/send
// @desc    Send notification using template
// @access  Private - Trainer
router.post('/template/:templateId/send', trainerMiddleware, [
  body('userId').notEmpty().withMessage('User ID is required')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { templateId } = req.params;
  const { userId, variables } = req.body;

  // Check if trainer has access to this user
  if (req.user.role === 'trainer' && 
      !req.user.trainerInfo.clients.includes(userId)) {
    throw new AppError('You can only send notifications to your clients', 403);
  }

  const result = await NotificationService.sendUsingTemplate(templateId, userId, variables);

  if (result.success) {
    res.status(201).json({
      success: true,
      message: 'Template notification sent successfully',
      data: result
    });
  } else {
    res.status(400).json({
      success: false,
      message: 'Failed to send template notification',
      error: result.error
    });
  }
}));

module.exports = router;
