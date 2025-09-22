const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware to verify JWT token
const authMiddleware = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.header('Authorization');
    
    if (!authHeader) {
      return res.status(401).json({ 
        success: false, 
        message: 'No authorization header provided' 
      });
    }

    // Check if token starts with 'Bearer '
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid authorization format. Use Bearer <token>' 
      });
    }

    // Extract token
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'No token provided' 
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from database
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Token is valid but user not found' 
      });
    }

    if (!user.isActive) {
      return res.status(401).json({ 
        success: false, 
        message: 'User account is deactivated' 
      });
    }

    // Add user to request object
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid token' 
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false, 
        message: 'Token expired' 
      });
    }

    console.error('Auth middleware error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during authentication' 
    });
  }
};

// Middleware to check user roles
const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication required' 
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: `Access denied. Required roles: ${allowedRoles.join(', ')}` 
      });
    }

    next();
  };
};

// Middleware to check if user is trainer
const trainerMiddleware = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ 
      success: false, 
      message: 'Authentication required' 
    });
  }

  if (req.user.role !== 'trainer' && req.user.role !== 'admin') {
    return res.status(403).json({ 
      success: false, 
      message: 'Trainer access required' 
    });
  }

  next();
};

// Middleware to check if user is admin
const adminMiddleware = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ 
      success: false, 
      message: 'Authentication required' 
    });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({ 
      success: false, 
      message: 'Admin access required' 
    });
  }

  next();
};

// Middleware to check subscription access
const subscriptionMiddleware = (requiredLevel = 'free') => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication required' 
      });
    }

    const subscriptionLevels = {
      'free': 0,
      'premium': 1,
      'pro': 2
    };

    const userLevel = subscriptionLevels[req.user.subscriptionType] || 0;
    const requiredLevelValue = subscriptionLevels[requiredLevel] || 0;

    if (userLevel < requiredLevelValue) {
      return res.status(403).json({ 
        success: false, 
        message: `${requiredLevel} subscription required`,
        currentSubscription: req.user.subscriptionType,
        requiredSubscription: requiredLevel
      });
    }

    // Check if subscription is expired (for paid plans)
    if (req.user.subscriptionType !== 'free' && req.user.subscriptionExpiry) {
      if (new Date() > new Date(req.user.subscriptionExpiry)) {
        return res.status(403).json({ 
          success: false, 
          message: 'Subscription expired',
          subscriptionExpiry: req.user.subscriptionExpiry
        });
      }
    }

    next();
  };
};

// Middleware to check if user can access another user's data
const userAccessMiddleware = (req, res, next) => {
  const targetUserId = req.params.userId || req.params.id;
  
  if (!targetUserId) {
    return res.status(400).json({ 
      success: false, 
      message: 'User ID parameter required' 
    });
  }

  // Allow access if:
  // 1. User is accessing their own data
  // 2. User is an admin
  // 3. User is a trainer and target user is their client
  if (req.user._id.toString() === targetUserId ||
      req.user.role === 'admin' ||
      (req.user.role === 'trainer' && req.user.trainerInfo.clients.includes(targetUserId))) {
    next();
  } else {
    return res.status(403).json({ 
      success: false, 
      message: 'Access denied to this user data' 
    });
  }
};

// Middleware to track last login
const lastLoginMiddleware = async (req, res, next) => {
  if (req.user) {
    try {
      // Update last login timestamp
      await User.findByIdAndUpdate(req.user._id, {
        lastLogin: new Date()
      });
    } catch (error) {
      console.error('Error updating last login:', error);
      // Continue anyway, don't block the request
    }
  }
  next();
};

// Optional auth middleware (doesn't fail if no token)
const optionalAuthMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(); // Continue without user
    }

    const token = authHeader.substring(7);
    
    if (!token) {
      return next(); // Continue without user
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (user && user.isActive) {
      req.user = user;
    }
    
    next();
  } catch (error) {
    // Continue without user if token is invalid
    next();
  }
};

module.exports = {
  authMiddleware,
  roleMiddleware,
  trainerMiddleware,
  adminMiddleware,
  subscriptionMiddleware,
  userAccessMiddleware,
  lastLoginMiddleware,
  optionalAuthMiddleware
};
