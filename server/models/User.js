const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: function() {
      return !this.googleId; // Password required only if not Google OAuth user
    }
  },
  googleId: {
    type: String,
    sparse: true // Allows multiple null values
  },
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  avatar: {
    type: String,
    default: null
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  emailVerificationToken: String,
  passwordResetToken: String,
  passwordResetExpires: Date,
  
  // Subscription related fields
  subscriptions: [{
    planId: {
      type: String,
      enum: ['starter', 'pro', 'premium', 'ultra'],
      required: true
    },
    stripeSubscriptionId: String,
    status: {
      type: String,
      enum: ['active', 'canceled', 'past_due', 'unpaid'],
      default: 'active'
    },
    currentPeriodStart: Date,
    currentPeriodEnd: Date,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Usage tracking
  usage: {
    aiPhotos: {
      used: { type: Number, default: 0 },
      resetDate: { type: Date, default: Date.now }
    },
    aiModels: {
      used: { type: Number, default: 0 },
      models: [{ 
        id: String,
        name: String,
        createdAt: { type: Date, default: Date.now },
        status: { type: String, enum: ['training', 'ready', 'failed'], default: 'training' }
      }]
    }
  },
  
  // User preferences
  preferences: {
    notifications: {
      email: { type: Boolean, default: true },
      taskComplete: { type: Boolean, default: true },
      marketing: { type: Boolean, default: false }
    },
    language: { type: String, default: 'en' }
  }
}, {
  timestamps: true
});

// Index for better query performance
userSchema.index({ email: 1 });
userSchema.index({ googleId: 1 });
userSchema.index({ 'subscriptions.stripeSubscriptionId': 1 });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

// Get active subscriptions
userSchema.methods.getActiveSubscriptions = function() {
  return this.subscriptions.filter(sub => 
    sub.status === 'active' && 
    sub.currentPeriodEnd > new Date()
  );
};

// Calculate total monthly limits based on active subscriptions
userSchema.methods.getMonthlyLimits = function() {
  const activeSubscriptions = this.getActiveSubscriptions();
  
  const limits = {
    aiPhotos: 0,
    aiModels: 0,
    features: {
      videoGeneration: false,
      tryOnClothes: false,
      faceSwap: false,
      upscale: false,
      zoomOut: false,
      commercialUse: false,
      highSpeed: false,
      highestPriority: false
    }
  };
  
  const planLimits = {
    starter: { aiPhotos: 50, aiModels: 1 },
    pro: { aiPhotos: 1000, aiModels: 3, commercialUse: true },
    premium: { aiPhotos: 3000, aiModels: 10, videoGeneration: true, tryOnClothes: true, faceSwap: true, upscale: true, zoomOut: true, highSpeed: true },
    ultra: { aiPhotos: 10000, aiModels: 50, videoGeneration: true, tryOnClothes: true, faceSwap: true, upscale: true, zoomOut: true, commercialUse: true, highSpeed: true, highestPriority: true }
  };
  
  activeSubscriptions.forEach(sub => {
    const planLimit = planLimits[sub.planId];
    if (planLimit) {
      limits.aiPhotos += planLimit.aiPhotos;
      limits.aiModels += planLimit.aiModels;
      
      // Enable features if any subscription has them
      Object.keys(planLimit).forEach(feature => {
        if (typeof planLimit[feature] === 'boolean' && planLimit[feature]) {
          limits.features[feature] = true;
        }
      });
    }
  });
  
  return limits;
};

// Reset monthly usage if needed
userSchema.methods.resetMonthlyUsageIfNeeded = function() {
  const now = new Date();
  const lastReset = this.usage.aiPhotos.resetDate;
  
  // Reset if it's been more than 30 days
  if (now.getTime() - lastReset.getTime() > 30 * 24 * 60 * 60 * 1000) {
    this.usage.aiPhotos.used = 0;
    this.usage.aiPhotos.resetDate = now;
    return true;
  }
  return false;
};

// Check if user can perform action
userSchema.methods.canPerformAction = function(action, quantity = 1) {
  this.resetMonthlyUsageIfNeeded();
  const limits = this.getMonthlyLimits();
  
  switch (action) {
    case 'generatePhoto':
      return this.usage.aiPhotos.used + quantity <= limits.aiPhotos;
    case 'createModel':
      return this.usage.aiModels.used + quantity <= limits.aiModels;
    case 'generateVideo':
      return limits.features.videoGeneration;
    case 'tryOnClothes':
      return limits.features.tryOnClothes;
    case 'faceSwap':
      return limits.features.faceSwap;
    case 'upscale':
      return limits.features.upscale;
    case 'zoomOut':
      return limits.features.zoomOut;
    default:
      return false;
  }
};

module.exports = mongoose.model('User', userSchema);