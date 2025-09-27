const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  taskId: {
    type: String,
    required: true,
    unique: true
  },
  type: {
    type: String,
    enum: ['photo_generation', 'video_generation', 'try_on_clothes', 'face_swap', 'upscale', 'zoom_out', 'model_training'],
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'cancelled'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'highest'],
    default: 'medium'
  },
  
  // Input data
  inputData: {
    photos: [String], // Array of photo URLs/paths
    stylePackage: String, // For photo generation
    action: String, // For video generation
    clothing: String, // For try-on clothes
    targetFace: String, // For face swap
    settings: mongoose.Schema.Types.Mixed // Additional settings
  },
  
  // Output data
  outputData: {
    results: [String], // Array of result URLs/paths
    thumbnails: [String], // Thumbnail URLs for quick preview
    metadata: mongoose.Schema.Types.Mixed // Additional metadata
  },
  
  // Processing information
  processing: {
    startedAt: Date,
    completedAt: Date,
    estimatedDuration: Number, // in seconds
    actualDuration: Number, // in seconds
    progress: { type: Number, default: 0, min: 0, max: 100 },
    currentStep: String,
    totalSteps: Number,
    errorMessage: String,
    retryCount: { type: Number, default: 0 },
    maxRetries: { type: Number, default: 3 }
  },
  
  // Billing information
  billing: {
    cost: { type: Number, default: 0 },
    creditsUsed: { type: Number, default: 1 },
    subscriptionId: String
  },
  
  // Quality and settings
  quality: {
    type: String,
    enum: ['standard', 'high', 'ultra'],
    default: 'standard'
  },
  
  // Expiration (results are kept for limited time)
  expiresAt: {
    type: Date,
    default: function() {
      // Results expire after 30 days
      return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    }
  }
}, {
  timestamps: true
});

// Indexes for better query performance
taskSchema.index({ userId: 1, createdAt: -1 });
taskSchema.index({ taskId: 1 });
taskSchema.index({ status: 1, priority: -1, createdAt: 1 });
taskSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Methods
taskSchema.methods.updateProgress = function(progress, currentStep) {
  this.processing.progress = Math.min(100, Math.max(0, progress));
  if (currentStep) {
    this.processing.currentStep = currentStep;
  }
  return this.save();
};

taskSchema.methods.markAsProcessing = function() {
  this.status = 'processing';
  this.processing.startedAt = new Date();
  return this.save();
};

taskSchema.methods.markAsCompleted = function(outputData) {
  this.status = 'completed';
  this.processing.completedAt = new Date();
  this.processing.progress = 100;
  
  if (this.processing.startedAt) {
    this.processing.actualDuration = Math.floor(
      (this.processing.completedAt - this.processing.startedAt) / 1000
    );
  }
  
  if (outputData) {
    this.outputData = { ...this.outputData, ...outputData };
  }
  
  return this.save();
};

taskSchema.methods.markAsFailed = function(errorMessage) {
  this.status = 'failed';
  this.processing.completedAt = new Date();
  this.processing.errorMessage = errorMessage;
  
  if (this.processing.startedAt) {
    this.processing.actualDuration = Math.floor(
      (this.processing.completedAt - this.processing.startedAt) / 1000
    );
  }
  
  return this.save();
};

taskSchema.methods.canRetry = function() {
  return this.processing.retryCount < this.processing.maxRetries;
};

taskSchema.methods.retry = function() {
  if (!this.canRetry()) {
    throw new Error('Maximum retry attempts exceeded');
  }
  
  this.processing.retryCount += 1;
  this.status = 'pending';
  this.processing.progress = 0;
  this.processing.currentStep = null;
  this.processing.errorMessage = null;
  
  return this.save();
};

// Static methods
taskSchema.statics.getQueueStats = function() {
  return this.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        avgDuration: { $avg: '$processing.actualDuration' }
      }
    }
  ]);
};

taskSchema.statics.getUserTaskHistory = function(userId, limit = 50) {
  return this.find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select('-inputData.photos -outputData.results'); // Exclude large data for list view
};

module.exports = mongoose.model('Task', taskSchema);