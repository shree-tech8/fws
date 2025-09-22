const mongoose = require('mongoose');

// FAQ schema for predefined questions and answers
const faqSchema = new mongoose.Schema({
  category: {
    type: String,
    enum: [
      'general', 'workouts', 'diet', 'nutrition', 'progress_tracking',
      'app_usage', 'subscription', 'account', 'technical', 'safety',
      'equipment', 'injury_prevention', 'motivation', 'community'
    ],
    required: true
  },
  question: {
    type: String,
    required: true,
    trim: true
  },
  answer: {
    type: String,
    required: true,
    trim: true
  },
  keywords: [String], // for better matching
  alternativeQuestions: [String], // different ways to ask the same question
  
  // Rich response options
  responseType: {
    type: String,
    enum: ['text', 'rich', 'interactive'],
    default: 'text'
  },
  richResponse: {
    title: String,
    description: String,
    image: String, // Cloudinary URL
    buttons: [{
      text: String,
      action: String, // deep link or action
      type: {
        type: String,
        enum: ['url', 'postback', 'phone']
      }
    }],
    carousel: [{
      title: String,
      subtitle: String,
      image: String,
      buttons: [{
        text: String,
        action: String
      }]
    }]
  },
  
  // Related content
  relatedTopics: [String],
  relatedWorkouts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WorkoutPlan'
  }],
  relatedRecipes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Recipe'
  }],
  
  // Analytics
  viewCount: { type: Number, default: 0 },
  helpfulCount: { type: Number, default: 0 },
  notHelpfulCount: { type: Number, default: 0 },
  
  // Content management
  isActive: { type: Boolean, default: true },
  lastUpdated: { type: Date, default: Date.now },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Localization
  language: {
    type: String,
    default: 'en'
  },
  translations: [{
    language: String,
    question: String,
    answer: String,
    keywords: [String]
  }]
}, {
  timestamps: true
});

// Chat conversation schema
const chatConversationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sessionId: {
    type: String,
    required: true,
    unique: true
  },
  
  // Conversation metadata
  title: String, // auto-generated from first question
  category: {
    type: String,
    enum: [
      'general', 'workouts', 'diet', 'nutrition', 'progress_tracking',
      'app_usage', 'subscription', 'account', 'technical', 'safety',
      'equipment', 'injury_prevention', 'motivation', 'community', 'other'
    ]
  },
  
  // Messages in the conversation
  messages: [{
    messageId: {
      type: String,
      required: true
    },
    sender: {
      type: String,
      enum: ['user', 'bot', 'trainer'],
      required: true
    },
    type: {
      type: String,
      enum: ['text', 'image', 'video', 'audio', 'file', 'quick_reply', 'carousel'],
      default: 'text'
    },
    content: {
      text: String,
      media: {
        url: String,
        type: String, // image, video, audio, document
        caption: String
      },
      quickReplies: [String],
      carousel: [{
        title: String,
        subtitle: String,
        image: String,
        buttons: [{
          text: String,
          action: String
        }]
      }]
    },
    
    // Bot response metadata
    botResponse: {
      confidence: Number, // 0-1
      source: {
        type: String,
        enum: ['faq', 'ai', 'trainer', 'template'],
        default: 'ai'
      },
      faqId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FAQ'
      },
      aiModel: String, // e.g., 'gpt-4', 'custom-fitness-model'
      processingTime: Number, // in milliseconds
      fallbackUsed: Boolean
    },
    
    // User interaction
    userFeedback: {
      isHelpful: Boolean,
      rating: Number, // 1-5
      feedback: String
    },
    
    timestamp: {
      type: Date,
      default: Date.now
    },
    
    // Message status
    status: {
      type: String,
      enum: ['sent', 'delivered', 'read', 'failed'],
      default: 'sent'
    },
    
    // Context for AI
    context: {
      userIntent: String,
      entities: [String],
      previousContext: String
    }
  }],
  
  // Conversation state
  status: {
    type: String,
    enum: ['active', 'resolved', 'escalated', 'archived'],
    default: 'active'
  },
  
  // Escalation to human trainer
  escalation: {
    isEscalated: { type: Boolean, default: false },
    escalatedAt: Date,
    escalatedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reason: String,
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium'
    }
  },
  
  // Analytics and insights
  analytics: {
    totalMessages: { type: Number, default: 0 },
    avgResponseTime: Number, // in seconds
    resolutionTime: Number, // in minutes
    satisfactionRating: Number, // 1-5
    topicsDiscussed: [String],
    userEngagement: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    }
  },
  
  // Conversation summary
  summary: {
    mainTopic: String,
    keyPoints: [String],
    actionItems: [String],
    resolution: String,
    autoGenerated: { type: Boolean, default: false }
  },
  
  // Last activity
  lastMessageAt: {
    type: Date,
    default: Date.now
  },
  lastUserMessageAt: Date,
  lastBotMessageAt: Date,
  
  // Settings
  language: {
    type: String,
    default: 'en'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Chatbot analytics schema
const chatbotAnalyticsSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true
  },
  period: {
    type: String,
    enum: ['hourly', 'daily', 'weekly', 'monthly'],
    required: true
  },
  
  // Overall metrics
  totalConversations: { type: Number, default: 0 },
  totalMessages: { type: Number, default: 0 },
  uniqueUsers: { type: Number, default: 0 },
  newConversations: { type: Number, default: 0 },
  
  // Response metrics
  avgResponseTime: Number, // in seconds
  avgResolutionTime: Number, // in minutes
  botResolutionRate: Number, // percentage resolved without escalation
  escalationRate: Number, // percentage escalated to human
  
  // Satisfaction metrics
  avgSatisfactionRating: Number,
  totalFeedbackReceived: Number,
  positiveRatingPercentage: Number,
  
  // Topic breakdown
  topTopics: [{
    topic: String,
    count: Number,
    avgSatisfaction: Number
  }],
  
  // FAQ performance
  topFAQs: [{
    faqId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FAQ'
    },
    question: String,
    views: Number,
    helpfulVotes: Number,
    accuracy: Number
  }],
  
  // User behavior
  avgMessagesPerConversation: Number,
  returnUserRate: Number, // percentage of users who return
  peakUsageHours: [Number], // hours with most activity
  
  // Common issues
  commonIssues: [{
    issue: String,
    frequency: Number,
    resolutionRate: Number
  }],
  
  // Performance insights
  insights: {
    mostAccurateFAQ: String,
    leastAccurateFAQ: String,
    trendingtopics: [String],
    improvementAreas: [String],
    successStories: [String]
  }
}, {
  timestamps: true
});

// Chatbot training data schema
const chatbotTrainingSchema = new mongoose.Schema({
  trainingType: {
    type: String,
    enum: ['intent', 'entity', 'response', 'conversation_flow'],
    required: true
  },
  
  // Intent training
  intent: {
    name: String,
    examples: [String], // user utterances
    responses: [String], // bot responses
    confidence: Number
  },
  
  // Entity training
  entity: {
    name: String,
    type: {
      type: String,
      enum: ['custom', 'system', 'regex', 'list']
    },
    values: [{
      value: String,
      synonyms: [String]
    }],
    regex: String
  },
  
  // Conversation flow
  flow: {
    name: String,
    steps: [{
      stepId: String,
      condition: String,
      action: String,
      response: String,
      nextStep: String
    }]
  },
  
  // Training metadata
  domain: {
    type: String,
    enum: ['fitness', 'nutrition', 'general', 'technical'],
    required: true
  },
  language: {
    type: String,
    default: 'en'
  },
  version: {
    type: String,
    default: '1.0'
  },
  
  // Quality assurance
  isValidated: { type: Boolean, default: false },
  validatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  validationNotes: String,
  
  // Usage tracking
  isActive: { type: Boolean, default: true },
  usageCount: { type: Number, default: 0 },
  successRate: Number, // percentage of successful matches
  
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Quick reply templates schema
const quickReplyTemplateSchema = new mongoose.Schema({
  category: {
    type: String,
    enum: [
      'greeting', 'workout_help', 'diet_help', 'progress_help',
      'motivation', 'emergency', 'escalation', 'feedback'
    ],
    required: true
  },
  trigger: String, // when to show these quick replies
  replies: [{
    text: String,
    action: String, // what happens when tapped
    icon: String
  }],
  
  // Context
  context: {
    userType: [String], // e.g., ['beginner', 'intermediate']
    fitnessGoal: [String],
    conversationState: String
  },
  
  // Settings
  isActive: { type: Boolean, default: true },
  priority: { type: Number, default: 0 }, // higher priority shown first
  
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Indexes for better performance
faqSchema.index({ category: 1, isActive: 1 });
faqSchema.index({ '$**': 'text' }); // Full text search
chatConversationSchema.index({ user: 1, lastMessageAt: -1 });
chatConversationSchema.index({ sessionId: 1 });
chatConversationSchema.index({ status: 1, category: 1 });
chatbotAnalyticsSchema.index({ date: -1, period: 1 });
chatbotTrainingSchema.index({ trainingType: 1, domain: 1 });
quickReplyTemplateSchema.index({ category: 1, isActive: 1 });

// Create models
const FAQ = mongoose.model('FAQ', faqSchema);
const ChatConversation = mongoose.model('ChatConversation', chatConversationSchema);
const ChatbotAnalytics = mongoose.model('ChatbotAnalytics', chatbotAnalyticsSchema);
const ChatbotTraining = mongoose.model('ChatbotTraining', chatbotTrainingSchema);
const QuickReplyTemplate = mongoose.model('QuickReplyTemplate', quickReplyTemplateSchema);

module.exports = {
  FAQ,
  ChatConversation,
  ChatbotAnalytics,
  ChatbotTraining,
  QuickReplyTemplate
};
