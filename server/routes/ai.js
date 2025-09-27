const express = require('express');
const { body, validationResult } = require('express-validator');
const { v4: uuidv4 } = require('uuid');

const User = require('../models/User');
const Task = require('../models/Task');
const { 
  authMiddleware, 
  requireEmailVerification, 
  requireActiveSubscription,
  requirePermission,
  requireSubscriptionTier,
  subscriptionRateLimit
} = require('../middleware/auth');
const { addToQueue } = require('../services/taskQueue');

const router = express.Router();

// Style packages for photo generation
const STYLE_PACKAGES = {
  linkedin: {
    id: 'linkedin',
    name: 'LinkedIn Professional',
    description: 'Professional headshots perfect for LinkedIn profiles',
    category: 'professional',
    samples: ['/samples/linkedin1.jpg', '/samples/linkedin2.jpg']
  },
  tinder: {
    id: 'tinder',
    name: 'Tinder Dating',
    description: 'Attractive photos for dating profiles',
    category: 'lifestyle',
    samples: ['/samples/tinder1.jpg', '/samples/tinder2.jpg']
  },
  halloween: {
    id: 'halloween',
    name: 'Halloween Costume',
    description: 'Spooky and fun Halloween-themed photos',
    category: 'seasonal',
    samples: ['/samples/halloween1.jpg', '/samples/halloween2.jpg']
  },
  business: {
    id: 'business',
    name: 'Business Executive',
    description: 'Corporate executive style photos',
    category: 'professional',
    samples: ['/samples/business1.jpg', '/samples/business2.jpg']
  },
  casual: {
    id: 'casual',
    name: 'Casual Lifestyle',
    description: 'Relaxed, everyday lifestyle photos',
    category: 'lifestyle',
    samples: ['/samples/casual1.jpg', '/samples/casual2.jpg']
  },
  glamour: {
    id: 'glamour',
    name: 'Glamour Portrait',
    description: 'High-fashion glamour shots',
    category: 'fashion',
    samples: ['/samples/glamour1.jpg', '/samples/glamour2.jpg']
  }
};

// Video actions for video generation
const VIDEO_ACTIONS = {
  talking: {
    id: 'talking',
    name: 'Talking',
    description: 'Generate a video of the person talking',
    duration: '5-10 seconds',
    requiredTier: 'premium'
  },
  dancing: {
    id: 'dancing',
    name: 'Dancing',
    description: 'Generate a video of the person dancing',
    duration: '10-15 seconds',
    requiredTier: 'premium'
  },
  waving: {
    id: 'waving',
    name: 'Waving',
    description: 'Generate a video of the person waving',
    duration: '3-5 seconds',
    requiredTier: 'premium'
  },
  nodding: {
    id: 'nodding',
    name: 'Nodding',
    description: 'Generate a video of the person nodding',
    duration: '3-5 seconds',
    requiredTier: 'premium'
  }
};

// Get available style packages
router.get('/style-packages', authMiddleware, (req, res) => {
  try {
    const packages = Object.values(STYLE_PACKAGES).map(pkg => ({
      id: pkg.id,
      name: pkg.name,
      description: pkg.description,
      category: pkg.category,
      samples: pkg.samples
    }));
    
    res.json({ packages });
  } catch (error) {
    console.error('Get style packages error:', error);
    res.status(500).json({ error: 'Failed to get style packages' });
  }
});

// Get available video actions
router.get('/video-actions', [authMiddleware, requireSubscriptionTier('premium')], (req, res) => {
  try {
    const actions = Object.values(VIDEO_ACTIONS).map(action => ({
      id: action.id,
      name: action.name,
      description: action.description,
      duration: action.duration,
      requiredTier: action.requiredTier
    }));
    
    res.json({ actions });
  } catch (error) {
    console.error('Get video actions error:', error);
    res.status(500).json({ error: 'Failed to get video actions' });
  }
});

// Generate AI photos
router.post('/generate-photos', [
  authMiddleware,
  requireEmailVerification,
  requireActiveSubscription,
  subscriptionRateLimit(),
  requirePermission('generatePhoto'),
  body('photos').isArray({ min: 10, max: 20 }).withMessage('Must provide 10-20 photos'),
  body('stylePackage').isIn(Object.keys(STYLE_PACKAGES)).withMessage('Invalid style package'),
  body('quantity').isInt({ min: 1, max: 50 }).withMessage('Quantity must be between 1 and 50')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { photos, stylePackage, quantity = 4, quality = 'standard' } = req.body;
    const user = await User.findById(req.user.id);
    
    // Check if user can generate the requested quantity
    if (!user.canPerformAction('generatePhoto', quantity)) {
      return res.status(403).json({ 
        error: 'Insufficient quota for requested quantity',
        requested: quantity,
        available: user.getMonthlyLimits().aiPhotos - user.usage.aiPhotos.used
      });
    }
    
    // Validate style package
    const styleConfig = STYLE_PACKAGES[stylePackage];
    if (!styleConfig) {
      return res.status(400).json({ error: 'Invalid style package' });
    }
    
    // Create task
    const taskId = uuidv4();
    const task = new Task({
      userId: user._id,
      taskId,
      type: 'photo_generation',
      status: 'pending',
      priority: user.getActiveSubscriptions().some(sub => sub.planId === 'ultra') ? 'highest' : 'medium',
      inputData: {
        photos,
        stylePackage,
        settings: {
          quantity,
          quality,
          styleConfig
        }
      },
      processing: {
        estimatedDuration: quantity * 30, // 30 seconds per photo
        totalSteps: quantity
      },
      billing: {
        creditsUsed: quantity
      },
      quality
    });
    
    await task.save();
    
    // Add to processing queue
    await addToQueue('photo_generation', {
      taskId,
      userId: user._id.toString(),
      photos,
      stylePackage,
      quantity,
      quality,
      priority: task.priority
    });
    
    // Update user usage
    user.usage.aiPhotos.used += quantity;
    await user.save();
    
    res.status(201).json({
      message: 'Photo generation task created successfully',
      taskId,
      estimatedDuration: task.processing.estimatedDuration,
      status: 'pending',
      quantity
    });
  } catch (error) {
    console.error('Generate photos error:', error);
    res.status(500).json({ error: 'Failed to create photo generation task' });
  }
});

// Generate AI video
router.post('/generate-video', [
  authMiddleware,
  requireEmailVerification,
  requireActiveSubscription,
  requireSubscriptionTier('premium'),
  subscriptionRateLimit(),
  requirePermission('generateVideo'),
  body('photo').isString().withMessage('Photo is required'),
  body('action').isIn(Object.keys(VIDEO_ACTIONS)).withMessage('Invalid video action')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { photo, action, quality = 'standard' } = req.body;
    const user = await User.findById(req.user.id);
    
    // Validate action
    const actionConfig = VIDEO_ACTIONS[action];
    if (!actionConfig) {
      return res.status(400).json({ error: 'Invalid video action' });
    }
    
    // Create task
    const taskId = uuidv4();
    const task = new Task({
      userId: user._id,
      taskId,
      type: 'video_generation',
      status: 'pending',
      priority: user.getActiveSubscriptions().some(sub => sub.planId === 'ultra') ? 'highest' : 'high',
      inputData: {
        photos: [photo],
        action,
        settings: {
          quality,
          actionConfig
        }
      },
      processing: {
        estimatedDuration: 120, // 2 minutes for video generation
        totalSteps: 5
      },
      billing: {
        creditsUsed: 5 // Video generation costs more
      },
      quality
    });
    
    await task.save();
    
    // Add to processing queue
    await addToQueue('video_generation', {
      taskId,
      userId: user._id.toString(),
      photo,
      action,
      quality,
      priority: task.priority
    });
    
    res.status(201).json({
      message: 'Video generation task created successfully',
      taskId,
      estimatedDuration: task.processing.estimatedDuration,
      status: 'pending',
      action: actionConfig.name
    });
  } catch (error) {
    console.error('Generate video error:', error);
    res.status(500).json({ error: 'Failed to create video generation task' });
  }
});

// Try on clothes
router.post('/try-on-clothes', [
  authMiddleware,
  requireEmailVerification,
  requireActiveSubscription,
  requireSubscriptionTier('premium'),
  subscriptionRateLimit(),
  requirePermission('tryOnClothes'),
  body('photo').isString().withMessage('Photo is required'),
  body('clothing').isString().withMessage('Clothing item is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { photo, clothing, quality = 'standard' } = req.body;
    const user = await User.findById(req.user.id);
    
    // Create task
    const taskId = uuidv4();
    const task = new Task({
      userId: user._id,
      taskId,
      type: 'try_on_clothes',
      status: 'pending',
      priority: user.getActiveSubscriptions().some(sub => sub.planId === 'ultra') ? 'highest' : 'high',
      inputData: {
        photos: [photo],
        clothing,
        settings: {
          quality
        }
      },
      processing: {
        estimatedDuration: 60, // 1 minute for try-on
        totalSteps: 3
      },
      billing: {
        creditsUsed: 2
      },
      quality
    });
    
    await task.save();
    
    // Add to processing queue
    await addToQueue('try_on_clothes', {
      taskId,
      userId: user._id.toString(),
      photo,
      clothing,
      quality,
      priority: task.priority
    });
    
    res.status(201).json({
      message: 'Try-on clothes task created successfully',
      taskId,
      estimatedDuration: task.processing.estimatedDuration,
      status: 'pending'
    });
  } catch (error) {
    console.error('Try on clothes error:', error);
    res.status(500).json({ error: 'Failed to create try-on clothes task' });
  }
});

// Face swap
router.post('/face-swap', [
  authMiddleware,
  requireEmailVerification,
  requireActiveSubscription,
  requireSubscriptionTier('premium'),
  subscriptionRateLimit(),
  requirePermission('faceSwap'),
  body('sourcePhoto').isString().withMessage('Source photo is required'),
  body('targetPhoto').isString().withMessage('Target photo is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { sourcePhoto, targetPhoto, quality = 'standard' } = req.body;
    const user = await User.findById(req.user.id);
    
    // Create task
    const taskId = uuidv4();
    const task = new Task({
      userId: user._id,
      taskId,
      type: 'face_swap',
      status: 'pending',
      priority: user.getActiveSubscriptions().some(sub => sub.planId === 'ultra') ? 'highest' : 'high',
      inputData: {
        photos: [sourcePhoto],
        targetFace: targetPhoto,
        settings: {
          quality
        }
      },
      processing: {
        estimatedDuration: 45, // 45 seconds for face swap
        totalSteps: 3
      },
      billing: {
        creditsUsed: 2
      },
      quality
    });
    
    await task.save();
    
    // Add to processing queue
    await addToQueue('face_swap', {
      taskId,
      userId: user._id.toString(),
      sourcePhoto,
      targetPhoto,
      quality,
      priority: task.priority
    });
    
    res.status(201).json({
      message: 'Face swap task created successfully',
      taskId,
      estimatedDuration: task.processing.estimatedDuration,
      status: 'pending'
    });
  } catch (error) {
    console.error('Face swap error:', error);
    res.status(500).json({ error: 'Failed to create face swap task' });
  }
});

// Upscale image
router.post('/upscale', [
  authMiddleware,
  requireEmailVerification,
  requireActiveSubscription,
  requireSubscriptionTier('premium'),
  subscriptionRateLimit(),
  requirePermission('upscale'),
  body('photo').isString().withMessage('Photo is required'),
  body('scale').isInt({ min: 2, max: 4 }).withMessage('Scale must be between 2 and 4')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { photo, scale = 2 } = req.body;
    const user = await User.findById(req.user.id);
    
    // Create task
    const taskId = uuidv4();
    const task = new Task({
      userId: user._id,
      taskId,
      type: 'upscale',
      status: 'pending',
      priority: user.getActiveSubscriptions().some(sub => sub.planId === 'ultra') ? 'highest' : 'medium',
      inputData: {
        photos: [photo],
        settings: {
          scale
        }
      },
      processing: {
        estimatedDuration: 30, // 30 seconds for upscale
        totalSteps: 2
      },
      billing: {
        creditsUsed: 1
      },
      quality: 'high'
    });
    
    await task.save();
    
    // Add to processing queue
    await addToQueue('upscale', {
      taskId,
      userId: user._id.toString(),
      photo,
      scale,
      priority: task.priority
    });
    
    res.status(201).json({
      message: 'Upscale task created successfully',
      taskId,
      estimatedDuration: task.processing.estimatedDuration,
      status: 'pending',
      scale
    });
  } catch (error) {
    console.error('Upscale error:', error);
    res.status(500).json({ error: 'Failed to create upscale task' });
  }
});

// Zoom out (background extension)
router.post('/zoom-out', [
  authMiddleware,
  requireEmailVerification,
  requireActiveSubscription,
  requireSubscriptionTier('premium'),
  subscriptionRateLimit(),
  requirePermission('zoomOut'),
  body('photo').isString().withMessage('Photo is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { photo, quality = 'standard' } = req.body;
    const user = await User.findById(req.user.id);
    
    // Create task
    const taskId = uuidv4();
    const task = new Task({
      userId: user._id,
      taskId,
      type: 'zoom_out',
      status: 'pending',
      priority: user.getActiveSubscriptions().some(sub => sub.planId === 'ultra') ? 'highest' : 'medium',
      inputData: {
        photos: [photo],
        settings: {
          quality
        }
      },
      processing: {
        estimatedDuration: 45, // 45 seconds for zoom out
        totalSteps: 3
      },
      billing: {
        creditsUsed: 2
      },
      quality
    });
    
    await task.save();
    
    // Add to processing queue
    await addToQueue('zoom_out', {
      taskId,
      userId: user._id.toString(),
      photo,
      quality,
      priority: task.priority
    });
    
    res.status(201).json({
      message: 'Zoom out task created successfully',
      taskId,
      estimatedDuration: task.processing.estimatedDuration,
      status: 'pending'
    });
  } catch (error) {
    console.error('Zoom out error:', error);
    res.status(500).json({ error: 'Failed to create zoom out task' });
  }
});

// Train AI model (AI Influencer)
router.post('/train-model', [
  authMiddleware,
  requireEmailVerification,
  requireActiveSubscription,
  subscriptionRateLimit(),
  requirePermission('createModel'),
  body('photos').isArray({ min: 15, max: 50 }).withMessage('Must provide 15-50 photos for model training'),
  body('modelName').isString().isLength({ min: 1, max: 50 }).withMessage('Model name is required (1-50 characters)')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { photos, modelName, description = '' } = req.body;
    const user = await User.findById(req.user.id);
    
    // Check if user has reached model limit
    if (!user.canPerformAction('createModel')) {
      return res.status(403).json({ 
        error: 'Model limit reached for your subscription',
        current: user.usage.aiModels.used,
        limit: user.getMonthlyLimits().aiModels
      });
    }
    
    // Create task
    const taskId = uuidv4();
    const modelId = uuidv4();
    
    const task = new Task({
      userId: user._id,
      taskId,
      type: 'model_training',
      status: 'pending',
      priority: user.getActiveSubscriptions().some(sub => sub.planId === 'ultra') ? 'highest' : 'low',
      inputData: {
        photos,
        settings: {
          modelName,
          description,
          modelId
        }
      },
      processing: {
        estimatedDuration: 1800, // 30 minutes for model training
        totalSteps: 10
      },
      billing: {
        creditsUsed: 10 // Model training costs more
      },
      quality: 'high'
    });
    
    await task.save();
    
    // Add model to user's models list
    user.usage.aiModels.models.push({
      id: modelId,
      name: modelName,
      status: 'training'
    });
    user.usage.aiModels.used += 1;
    await user.save();
    
    // Add to processing queue
    await addToQueue('model_training', {
      taskId,
      userId: user._id.toString(),
      photos,
      modelName,
      description,
      modelId,
      priority: task.priority
    });
    
    res.status(201).json({
      message: 'AI model training started successfully',
      taskId,
      modelId,
      estimatedDuration: task.processing.estimatedDuration,
      status: 'pending',
      modelName
    });
  } catch (error) {
    console.error('Train model error:', error);
    res.status(500).json({ error: 'Failed to start model training' });
  }
});

// Get task status
router.get('/task/:taskId', authMiddleware, async (req, res) => {
  try {
    const { taskId } = req.params;
    const task = await Task.findOne({ taskId, userId: req.user.id });
    
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    res.json({
      taskId: task.taskId,
      type: task.type,
      status: task.status,
      progress: task.processing.progress,
      currentStep: task.processing.currentStep,
      estimatedDuration: task.processing.estimatedDuration,
      actualDuration: task.processing.actualDuration,
      createdAt: task.createdAt,
      completedAt: task.processing.completedAt,
      results: task.outputData.results || [],
      thumbnails: task.outputData.thumbnails || [],
      errorMessage: task.processing.errorMessage
    });
  } catch (error) {
    console.error('Get task status error:', error);
    res.status(500).json({ error: 'Failed to get task status' });
  }
});

// Get user's task history
router.get('/tasks', authMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 20, type, status } = req.query;
    const skip = (page - 1) * limit;
    
    const filter = { userId: req.user.id };
    if (type) filter.type = type;
    if (status) filter.status = status;
    
    const tasks = await Task.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-inputData.photos -outputData.results'); // Exclude large data
    
    const total = await Task.countDocuments(filter);
    
    res.json({
      tasks: tasks.map(task => ({
        taskId: task.taskId,
        type: task.type,
        status: task.status,
        progress: task.processing.progress,
        createdAt: task.createdAt,
        completedAt: task.processing.completedAt,
        estimatedDuration: task.processing.estimatedDuration,
        actualDuration: task.processing.actualDuration,
        thumbnails: task.outputData.thumbnails || [],
        errorMessage: task.processing.errorMessage
      })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Failed to get tasks' });
  }
});

// Cancel task
router.post('/task/:taskId/cancel', authMiddleware, async (req, res) => {
  try {
    const { taskId } = req.params;
    const task = await Task.findOne({ taskId, userId: req.user.id });
    
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    if (task.status === 'completed' || task.status === 'failed') {
      return res.status(400).json({ error: 'Cannot cancel completed or failed task' });
    }
    
    task.status = 'cancelled';
    task.processing.completedAt = new Date();
    await task.save();
    
    // TODO: Remove from queue if still pending
    
    res.json({ message: 'Task cancelled successfully' });
  } catch (error) {
    console.error('Cancel task error:', error);
    res.status(500).json({ error: 'Failed to cancel task' });
  }
});

module.exports = router;