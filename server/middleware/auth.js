const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware to verify JWT token
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }
    
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId);
      
      if (!user) {
        return res.status(401).json({ error: 'Invalid token. User not found.' });
      }
      
      req.user = { id: user._id, email: user.email };
      next();
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({ error: 'Token expired. Please login again.' });
      } else if (jwtError.name === 'JsonWebTokenError') {
        return res.status(401).json({ error: 'Invalid token.' });
      } else {
        throw jwtError;
      }
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
};

// Middleware to check if user has verified email
const requireEmailVerification = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user.isEmailVerified) {
      return res.status(403).json({ 
        error: 'Email verification required',
        code: 'EMAIL_NOT_VERIFIED'
      });
    }
    
    next();
  } catch (error) {
    console.error('Email verification middleware error:', error);
    res.status(500).json({ error: 'Verification check failed' });
  }
};

// Middleware to check if user has active subscription
const requireActiveSubscription = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const activeSubscriptions = user.getActiveSubscriptions();
    
    if (activeSubscriptions.length === 0) {
      return res.status(403).json({ 
        error: 'Active subscription required',
        code: 'NO_ACTIVE_SUBSCRIPTION'
      });
    }
    
    req.userSubscriptions = activeSubscriptions;
    next();
  } catch (error) {
    console.error('Subscription middleware error:', error);
    res.status(500).json({ error: 'Subscription check failed' });
  }
};

// Middleware to check if user can perform specific action
const requirePermission = (action, quantity = 1) => {
  return async (req, res, next) => {
    try {
      const user = await User.findById(req.user.id);
      
      if (!user.canPerformAction(action, quantity)) {
        const limits = user.getMonthlyLimits();
        
        return res.status(403).json({ 
          error: `Insufficient permissions or quota exceeded for ${action}`,
          code: 'QUOTA_EXCEEDED',
          limits,
          usage: user.usage
        });
      }
      
      next();
    } catch (error) {
      console.error('Permission middleware error:', error);
      res.status(500).json({ error: 'Permission check failed' });
    }
  };
};

// Middleware to check subscription tier
const requireSubscriptionTier = (minTier) => {
  const tierHierarchy = {
    'starter': 1,
    'pro': 2,
    'premium': 3,
    'ultra': 4
  };
  
  return async (req, res, next) => {
    try {
      const user = await User.findById(req.user.id);
      const activeSubscriptions = user.getActiveSubscriptions();
      
      if (activeSubscriptions.length === 0) {
        return res.status(403).json({ 
          error: 'Active subscription required',
          code: 'NO_ACTIVE_SUBSCRIPTION'
        });
      }
      
      const hasRequiredTier = activeSubscriptions.some(sub => 
        tierHierarchy[sub.planId] >= tierHierarchy[minTier]
      );
      
      if (!hasRequiredTier) {
        return res.status(403).json({ 
          error: `${minTier} subscription or higher required`,
          code: 'INSUFFICIENT_SUBSCRIPTION_TIER',
          requiredTier: minTier,
          currentTiers: activeSubscriptions.map(sub => sub.planId)
        });
      }
      
      next();
    } catch (error) {
      console.error('Subscription tier middleware error:', error);
      res.status(500).json({ error: 'Subscription tier check failed' });
    }
  };
};

// Middleware to rate limit based on subscription tier
const subscriptionRateLimit = () => {
  const rateLimits = {
    'starter': { windowMs: 60 * 1000, max: 10 }, // 10 requests per minute
    'pro': { windowMs: 60 * 1000, max: 50 }, // 50 requests per minute
    'premium': { windowMs: 60 * 1000, max: 100 }, // 100 requests per minute
    'ultra': { windowMs: 60 * 1000, max: 200 } // 200 requests per minute
  };
  
  return async (req, res, next) => {
    try {
      const user = await User.findById(req.user.id);
      const activeSubscriptions = user.getActiveSubscriptions();
      
      if (activeSubscriptions.length === 0) {
        return res.status(403).json({ 
          error: 'Active subscription required',
          code: 'NO_ACTIVE_SUBSCRIPTION'
        });
      }
      
      // Get the highest tier for rate limiting
      const highestTier = activeSubscriptions.reduce((highest, sub) => {
        const tierHierarchy = { 'starter': 1, 'pro': 2, 'premium': 3, 'ultra': 4 };
        return tierHierarchy[sub.planId] > tierHierarchy[highest] ? sub.planId : highest;
      }, 'starter');
      
      // Simple in-memory rate limiting (in production, use Redis)
      const key = `rate_limit_${req.user.id}`;
      const now = Date.now();
      const windowMs = rateLimits[highestTier].windowMs;
      const maxRequests = rateLimits[highestTier].max;
      
      if (!req.app.locals.rateLimitStore) {
        req.app.locals.rateLimitStore = {};
      }
      
      const userRequests = req.app.locals.rateLimitStore[key] || [];
      const validRequests = userRequests.filter(timestamp => now - timestamp < windowMs);
      
      if (validRequests.length >= maxRequests) {
        return res.status(429).json({ 
          error: 'Rate limit exceeded',
          code: 'RATE_LIMIT_EXCEEDED',
          retryAfter: Math.ceil(windowMs / 1000)
        });
      }
      
      validRequests.push(now);
      req.app.locals.rateLimitStore[key] = validRequests;
      
      next();
    } catch (error) {
      console.error('Rate limit middleware error:', error);
      res.status(500).json({ error: 'Rate limit check failed' });
    }
  };
};

module.exports = {
  authMiddleware,
  requireEmailVerification,
  requireActiveSubscription,
  requirePermission,
  requireSubscriptionTier,
  subscriptionRateLimit
};