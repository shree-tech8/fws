const express = require('express');
const { body, validationResult } = require('express-validator');
const { FAQ, ChatConversation, QuickReplyTemplate } = require('../models/Chatbot');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { trainerMiddleware, adminMiddleware } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/chatbot/chat
// @desc    Send message to chatbot
// @access  Private
router.post('/chat', [
  body('message').trim().notEmpty().withMessage('Message is required'),
  body('sessionId').optional().trim().notEmpty().withMessage('Session ID must be valid')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { message, sessionId } = req.body;
  const userId = req.user._id;

  // Find or create conversation
  let conversation;
  if (sessionId) {
    conversation = await ChatConversation.findOne({
      sessionId,
      user: userId
    });
  }

  if (!conversation) {
    // Create new conversation
    conversation = new ChatConversation({
      user: userId,
      sessionId: sessionId || `session_${Date.now()}_${userId}`,
      title: message.substring(0, 50) + (message.length > 50 ? '...' : ''),
      messages: []
    });
  }

  // Add user message
  const userMessage = {
    messageId: `msg_${Date.now()}_user`,
    sender: 'user',
    type: 'text',
    content: { text: message },
    timestamp: new Date()
  };

  conversation.messages.push(userMessage);

  // Generate bot response (simplified AI logic)
  const botResponse = await this.generateBotResponse(message, conversation, userId);

  // Add bot message
  const botMessage = {
    messageId: `msg_${Date.now()}_bot`,
    sender: 'bot',
    type: botResponse.type || 'text',
    content: botResponse.content,
    botResponse: {
      confidence: botResponse.confidence || 0.8,
      source: botResponse.source || 'ai',
      processingTime: Date.now() - Date.now() // Would be actual processing time
    },
    timestamp: new Date()
  };

  conversation.messages.push(botMessage);
  conversation.lastMessageAt = new Date();
  conversation.lastBotMessageAt = new Date();
  conversation.analytics.totalMessages = conversation.messages.length;

  await conversation.save();

  res.json({
    success: true,
    data: {
      sessionId: conversation.sessionId,
      message: botMessage,
      quickReplies: botResponse.quickReplies || []
    }
  });
}));

// Simple bot response generator (would be replaced with actual AI)
router.generateBotResponse = async function(userMessage, conversation, userId) {
  const lowerMessage = userMessage.toLowerCase();

  // Check for FAQ matches first
  const faqMatch = await FAQ.findOne({
    $or: [
      { question: { $regex: userMessage, $options: 'i' } },
      { keywords: { $in: [new RegExp(lowerMessage, 'i')] } },
      { alternativeQuestions: { $in: [new RegExp(lowerMessage, 'i')] } }
    ],
    isActive: true
  });

  if (faqMatch) {
    // Increment view count
    faqMatch.viewCount += 1;
    await faqMatch.save();

    return {
      type: 'text',
      content: { text: faqMatch.answer },
      confidence: 0.9,
      source: 'faq',
      quickReplies: ['Was this helpful?', 'Ask another question', 'Talk to trainer']
    };
  }

  // Simple keyword-based responses
  const responses = {
    workout: {
      content: { text: "I can help you with workouts! You can browse our exercise library, start a workout session, or ask me about specific exercises. What would you like to know?" },
      quickReplies: ['Show exercises', 'Start workout', 'Workout tips']
    },
    diet: {
      content: { text: "Let me help you with your diet! I can suggest meals, help you log food, or answer nutrition questions. What do you need help with?" },
      quickReplies: ['Log food', 'Meal suggestions', 'Nutrition tips']
    },
    progress: {
      content: { text: "I can help you track your progress! You can log measurements, view your achievements, or check your goal progress. What would you like to do?" },
      quickReplies: ['Log weight', 'View progress', 'Set new goal']
    },
    motivation: {
      content: { text: "Remember, every small step counts! You're doing great by being here. Consistency is key to achieving your fitness goals. What's your biggest challenge right now?" },
      quickReplies: ['I need motivation', 'Set reminder', 'Talk to trainer']
    }
  };

  // Check for keyword matches
  for (const [keyword, response] of Object.entries(responses)) {
    if (lowerMessage.includes(keyword)) {
      return {
        type: 'text',
        content: response.content,
        confidence: 0.7,
        source: 'ai',
        quickReplies: response.quickReplies
      };
    }
  }

  // Default response
  return {
    type: 'text',
    content: { 
      text: "I'm here to help you with your fitness journey! You can ask me about workouts, diet, progress tracking, or any other fitness-related questions. You can also type 'help' to see what I can do." 
    },
    confidence: 0.5,
    source: 'ai',
    quickReplies: ['Workout help', 'Diet help', 'Progress help', 'Talk to trainer']
  };
};

// @route   GET /api/chatbot/conversations
// @desc    Get user's chat conversations
// @access  Private
router.get('/conversations', asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const userId = req.user._id;

  const conversations = await ChatConversation.find({ user: userId })
    .select('sessionId title category lastMessageAt analytics.totalMessages status')
    .sort({ lastMessageAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await ChatConversation.countDocuments({ user: userId });

  res.json({
    success: true,
    data: {
      conversations,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalConversations: total
      }
    }
  });
}));

// @route   GET /api/chatbot/conversations/:sessionId
// @desc    Get conversation messages
// @access  Private
router.get('/conversations/:sessionId', asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const userId = req.user._id;

  const conversation = await ChatConversation.findOne({
    sessionId,
    user: userId
  });

  if (!conversation) {
    throw new AppError('Conversation not found', 404);
  }

  res.json({
    success: true,
    data: {
      conversation
    }
  });
}));

// @route   GET /api/chatbot/faqs
// @desc    Get FAQs
// @access  Private
router.get('/faqs', asyncHandler(async (req, res) => {
  const { category, search, page = 1, limit = 20 } = req.query;

  const query = { isActive: true };

  if (category) {
    query.category = category;
  }

  if (search) {
    query.$or = [
      { question: { $regex: search, $options: 'i' } },
      { answer: { $regex: search, $options: 'i' } },
      { keywords: { $in: [new RegExp(search, 'i')] } }
    ];
  }

  const faqs = await FAQ.find(query)
    .select('category question answer viewCount helpfulCount')
    .sort({ viewCount: -1, helpfulCount: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await FAQ.countDocuments(query);

  res.json({
    success: true,
    data: {
      faqs,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalFAQs: total
      }
    }
  });
}));

// @route   POST /api/chatbot/faqs/:faqId/feedback
// @desc    Provide feedback on FAQ
// @access  Private
router.post('/faqs/:faqId/feedback', [
  body('helpful').isBoolean().withMessage('Helpful must be a boolean')
], asyncHandler(async (req, res) => {
  const { faqId } = req.params;
  const { helpful } = req.body;

  const faq = await FAQ.findById(faqId);

  if (!faq) {
    throw new AppError('FAQ not found', 404);
  }

  if (helpful) {
    faq.helpfulCount += 1;
  } else {
    faq.notHelpfulCount += 1;
  }

  await faq.save();

  res.json({
    success: true,
    message: 'Feedback recorded successfully'
  });
}));

// @route   POST /api/chatbot/escalate
// @desc    Escalate conversation to human trainer
// @access  Private
router.post('/escalate', [
  body('sessionId').notEmpty().withMessage('Session ID is required'),
  body('reason').optional().trim()
], asyncHandler(async (req, res) => {
  const { sessionId, reason } = req.body;
  const userId = req.user._id;

  const conversation = await ChatConversation.findOne({
    sessionId,
    user: userId
  });

  if (!conversation) {
    throw new AppError('Conversation not found', 404);
  }

  // Find user's assigned trainer
  const user = await User.findById(userId).populate('assignedTrainer');
  
  if (!user.assignedTrainer) {
    throw new AppError('No trainer assigned. Please contact support.', 400);
  }

  // Update conversation status
  conversation.escalation = {
    isEscalated: true,
    escalatedAt: new Date(),
    escalatedTo: user.assignedTrainer._id,
    reason: reason || 'User requested human assistance',
    priority: 'medium'
  };
  conversation.status = 'escalated';

  await conversation.save();

  // Notify trainer (simplified)
  // In production, you'd send a notification to the trainer

  res.json({
    success: true,
    message: 'Conversation escalated to your trainer. They will respond soon.',
    data: {
      trainerName: `${user.assignedTrainer.firstName} ${user.assignedTrainer.lastName}`
    }
  });
}));

// @route   GET /api/chatbot/quick-replies
// @desc    Get quick reply templates
// @access  Private
router.get('/quick-replies', asyncHandler(async (req, res) => {
  const { category } = req.query;

  const query = { isActive: true };

  if (category) {
    query.category = category;
  }

  const quickReplies = await QuickReplyTemplate.find(query)
    .sort({ priority: -1 })
    .limit(10);

  res.json({
    success: true,
    data: {
      quickReplies
    }
  });
}));

module.exports = router;
