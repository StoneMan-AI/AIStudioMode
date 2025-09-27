const Queue = require('bull');
const redis = require('redis');
const Task = require('../models/Task');
const User = require('../models/User');

// Redis connection
const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD,
  db: process.env.REDIS_DB || 0
};

// Create queues for different task types
const queues = {
  photo_generation: new Queue('photo generation', { redis: redisConfig }),
  video_generation: new Queue('video generation', { redis: redisConfig }),
  try_on_clothes: new Queue('try on clothes', { redis: redisConfig }),
  face_swap: new Queue('face swap', { redis: redisConfig }),
  upscale: new Queue('upscale', { redis: redisConfig }),
  zoom_out: new Queue('zoom out', { redis: redisConfig }),
  model_training: new Queue('model training', { redis: redisConfig })
};

// Priority mapping
const PRIORITY_MAP = {
  highest: 1,
  high: 2,
  medium: 3,
  low: 4,
  lowest: 5
};

// Add job to queue
async function addToQueue(taskType, jobData) {
  try {
    const queue = queues[taskType];
    if (!queue) {
      throw new Error(`Unknown task type: ${taskType}`);
    }

    const priority = PRIORITY_MAP[jobData.priority] || PRIORITY_MAP.medium;
    
    const job = await queue.add(taskType, jobData, {
      priority,
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 5000
      },
      removeOnComplete: 50, // Keep last 50 completed jobs
      removeOnFail: 100 // Keep last 100 failed jobs
    });

    console.log(`Job ${job.id} added to ${taskType} queue with priority ${jobData.priority}`);
    return job;
  } catch (error) {
    console.error('Error adding job to queue:', error);
    throw error;
  }
}

// Process photo generation jobs
queues.photo_generation.process(async (job) => {
  const { taskId, userId, photos, stylePackage, quantity, quality, priority } = job.data;
  
  try {
    // Update task status to processing
    const task = await Task.findOne({ taskId });
    if (!task) {
      throw new Error('Task not found');
    }
    
    await task.markAsProcessing();
    
    // Simulate AI photo generation process
    const results = [];
    const thumbnails = [];
    
    for (let i = 0; i < quantity; i++) {
      // Update progress
      const progress = Math.round(((i + 1) / quantity) * 100);
      await task.updateProgress(progress, i + 1, `Generating photo ${i + 1} of ${quantity}`);
      
      // Simulate processing time (replace with actual AI service call)
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock result (replace with actual AI service response)
      const photoResult = {
        id: `photo_${taskId}_${i + 1}`,
        url: `/generated/photos/${taskId}_${i + 1}_${quality}.jpg`,
        thumbnail: `/generated/thumbnails/${taskId}_${i + 1}_thumb.jpg`,
        style: stylePackage,
        quality,
        metadata: {
          width: quality === 'high' ? 2048 : 1024,
          height: quality === 'high' ? 2048 : 1024,
          format: 'jpg'
        }
      };
      
      results.push(photoResult);
      thumbnails.push(photoResult.thumbnail);
    }
    
    // Mark task as completed
    await task.markAsCompleted({
      results,
      thumbnails,
      totalGenerated: quantity,
      style: stylePackage,
      quality
    });
    
    console.log(`Photo generation task ${taskId} completed successfully`);
    return { success: true, results };
    
  } catch (error) {
    console.error(`Photo generation task ${taskId} failed:`, error);
    
    const task = await Task.findOne({ taskId });
    if (task) {
      await task.markAsFailed(error.message);
    }
    
    throw error;
  }
});

// Process video generation jobs
queues.video_generation.process(async (job) => {
  const { taskId, userId, photo, action, quality, priority } = job.data;
  
  try {
    const task = await Task.findOne({ taskId });
    if (!task) {
      throw new Error('Task not found');
    }
    
    await task.markAsProcessing();
    
    // Simulate video generation steps
    const steps = [
      'Analyzing input photo',
      'Preparing AI model',
      'Generating video frames',
      'Rendering final video',
      'Post-processing'
    ];
    
    for (let i = 0; i < steps.length; i++) {
      const progress = Math.round(((i + 1) / steps.length) * 100);
      await task.updateProgress(progress, i + 1, steps[i]);
      
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 15000));
    }
    
    // Mock video result
    const videoResult = {
      id: `video_${taskId}`,
      url: `/generated/videos/${taskId}_${quality}.mp4`,
      thumbnail: `/generated/thumbnails/${taskId}_video_thumb.jpg`,
      action,
      quality,
      duration: 10, // seconds
      metadata: {
        width: quality === 'high' ? 1920 : 1280,
        height: quality === 'high' ? 1080 : 720,
        format: 'mp4',
        fps: 30
      }
    };
    
    await task.markAsCompleted({
      results: [videoResult],
      thumbnails: [videoResult.thumbnail],
      action,
      quality
    });
    
    console.log(`Video generation task ${taskId} completed successfully`);
    return { success: true, result: videoResult };
    
  } catch (error) {
    console.error(`Video generation task ${taskId} failed:`, error);
    
    const task = await Task.findOne({ taskId });
    if (task) {
      await task.markAsFailed(error.message);
    }
    
    throw error;
  }
});

// Process try-on clothes jobs
queues.try_on_clothes.process(async (job) => {
  const { taskId, userId, photo, clothing, quality, priority } = job.data;
  
  try {
    const task = await Task.findOne({ taskId });
    if (!task) {
      throw new Error('Task not found');
    }
    
    await task.markAsProcessing();
    
    // Simulate try-on process
    const steps = ['Analyzing body pose', 'Fitting clothing', 'Rendering result'];
    
    for (let i = 0; i < steps.length; i++) {
      const progress = Math.round(((i + 1) / steps.length) * 100);
      await task.updateProgress(progress, i + 1, steps[i]);
      
      await new Promise(resolve => setTimeout(resolve, 8000));
    }
    
    const result = {
      id: `tryon_${taskId}`,
      url: `/generated/tryon/${taskId}_${quality}.jpg`,
      thumbnail: `/generated/thumbnails/${taskId}_tryon_thumb.jpg`,
      clothing,
      quality,
      metadata: {
        width: quality === 'high' ? 2048 : 1024,
        height: quality === 'high' ? 2048 : 1024,
        format: 'jpg'
      }
    };
    
    await task.markAsCompleted({
      results: [result],
      thumbnails: [result.thumbnail],
      clothing,
      quality
    });
    
    console.log(`Try-on clothes task ${taskId} completed successfully`);
    return { success: true, result };
    
  } catch (error) {
    console.error(`Try-on clothes task ${taskId} failed:`, error);
    
    const task = await Task.findOne({ taskId });
    if (task) {
      await task.markAsFailed(error.message);
    }
    
    throw error;
  }
});

// Process face swap jobs
queues.face_swap.process(async (job) => {
  const { taskId, userId, sourcePhoto, targetPhoto, quality, priority } = job.data;
  
  try {
    const task = await Task.findOne({ taskId });
    if (!task) {
      throw new Error('Task not found');
    }
    
    await task.markAsProcessing();
    
    const steps = ['Detecting faces', 'Aligning features', 'Swapping faces'];
    
    for (let i = 0; i < steps.length; i++) {
      const progress = Math.round(((i + 1) / steps.length) * 100);
      await task.updateProgress(progress, i + 1, steps[i]);
      
      await new Promise(resolve => setTimeout(resolve, 6000));
    }
    
    const result = {
      id: `faceswap_${taskId}`,
      url: `/generated/faceswap/${taskId}_${quality}.jpg`,
      thumbnail: `/generated/thumbnails/${taskId}_faceswap_thumb.jpg`,
      quality,
      metadata: {
        width: quality === 'high' ? 2048 : 1024,
        height: quality === 'high' ? 2048 : 1024,
        format: 'jpg'
      }
    };
    
    await task.markAsCompleted({
      results: [result],
      thumbnails: [result.thumbnail],
      quality
    });
    
    console.log(`Face swap task ${taskId} completed successfully`);
    return { success: true, result };
    
  } catch (error) {
    console.error(`Face swap task ${taskId} failed:`, error);
    
    const task = await Task.findOne({ taskId });
    if (task) {
      await task.markAsFailed(error.message);
    }
    
    throw error;
  }
});

// Process upscale jobs
queues.upscale.process(async (job) => {
  const { taskId, userId, photo, scale, priority } = job.data;
  
  try {
    const task = await Task.findOne({ taskId });
    if (!task) {
      throw new Error('Task not found');
    }
    
    await task.markAsProcessing();
    
    const steps = ['Analyzing image', 'Upscaling'];
    
    for (let i = 0; i < steps.length; i++) {
      const progress = Math.round(((i + 1) / steps.length) * 100);
      await task.updateProgress(progress, i + 1, steps[i]);
      
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
    
    const result = {
      id: `upscale_${taskId}`,
      url: `/generated/upscale/${taskId}_${scale}x.jpg`,
      thumbnail: `/generated/thumbnails/${taskId}_upscale_thumb.jpg`,
      scale,
      metadata: {
        width: 1024 * scale,
        height: 1024 * scale,
        format: 'jpg'
      }
    };
    
    await task.markAsCompleted({
      results: [result],
      thumbnails: [result.thumbnail],
      scale
    });
    
    console.log(`Upscale task ${taskId} completed successfully`);
    return { success: true, result };
    
  } catch (error) {
    console.error(`Upscale task ${taskId} failed:`, error);
    
    const task = await Task.findOne({ taskId });
    if (task) {
      await task.markAsFailed(error.message);
    }
    
    throw error;
  }
});

// Process zoom out jobs
queues.zoom_out.process(async (job) => {
  const { taskId, userId, photo, quality, priority } = job.data;
  
  try {
    const task = await Task.findOne({ taskId });
    if (!task) {
      throw new Error('Task not found');
    }
    
    await task.markAsProcessing();
    
    const steps = ['Analyzing image', 'Generating background', 'Blending'];
    
    for (let i = 0; i < steps.length; i++) {
      const progress = Math.round(((i + 1) / steps.length) * 100);
      await task.updateProgress(progress, i + 1, steps[i]);
      
      await new Promise(resolve => setTimeout(resolve, 7000));
    }
    
    const result = {
      id: `zoomout_${taskId}`,
      url: `/generated/zoomout/${taskId}_${quality}.jpg`,
      thumbnail: `/generated/thumbnails/${taskId}_zoomout_thumb.jpg`,
      quality,
      metadata: {
        width: quality === 'high' ? 2048 : 1024,
        height: quality === 'high' ? 2048 : 1024,
        format: 'jpg'
      }
    };
    
    await task.markAsCompleted({
      results: [result],
      thumbnails: [result.thumbnail],
      quality
    });
    
    console.log(`Zoom out task ${taskId} completed successfully`);
    return { success: true, result };
    
  } catch (error) {
    console.error(`Zoom out task ${taskId} failed:`, error);
    
    const task = await Task.findOne({ taskId });
    if (task) {
      await task.markAsFailed(error.message);
    }
    
    throw error;
  }
});

// Process model training jobs
queues.model_training.process(async (job) => {
  const { taskId, userId, photos, modelName, description, modelId, priority } = job.data;
  
  try {
    const task = await Task.findOne({ taskId });
    if (!task) {
      throw new Error('Task not found');
    }
    
    await task.markAsProcessing();
    
    const steps = [
      'Preprocessing photos',
      'Initializing model',
      'Training epoch 1/5',
      'Training epoch 2/5',
      'Training epoch 3/5',
      'Training epoch 4/5',
      'Training epoch 5/5',
      'Validating model',
      'Optimizing model',
      'Finalizing model'
    ];
    
    for (let i = 0; i < steps.length; i++) {
      const progress = Math.round(((i + 1) / steps.length) * 100);
      await task.updateProgress(progress, i + 1, steps[i]);
      
      // Model training takes longer
      await new Promise(resolve => setTimeout(resolve, 30000));
    }
    
    // Update user's model status
    const user = await User.findById(userId);
    if (user) {
      const model = user.usage.aiModels.models.find(m => m.id === modelId);
      if (model) {
        model.status = 'ready';
        model.trainedAt = new Date();
        await user.save();
      }
    }
    
    const result = {
      id: modelId,
      name: modelName,
      description,
      status: 'ready',
      trainedAt: new Date(),
      sampleImages: [
        `/generated/models/${modelId}/sample1.jpg`,
        `/generated/models/${modelId}/sample2.jpg`,
        `/generated/models/${modelId}/sample3.jpg`
      ]
    };
    
    await task.markAsCompleted({
      results: [result],
      modelId,
      modelName,
      status: 'ready'
    });
    
    console.log(`Model training task ${taskId} completed successfully`);
    return { success: true, result };
    
  } catch (error) {
    console.error(`Model training task ${taskId} failed:`, error);
    
    // Update user's model status to failed
    const user = await User.findById(userId);
    if (user) {
      const model = user.usage.aiModels.models.find(m => m.id === modelId);
      if (model) {
        model.status = 'failed';
        await user.save();
      }
    }
    
    const task = await Task.findOne({ taskId });
    if (task) {
      await task.markAsFailed(error.message);
    }
    
    throw error;
  }
});

// Queue event handlers
Object.keys(queues).forEach(queueName => {
  const queue = queues[queueName];
  
  queue.on('completed', (job, result) => {
    console.log(`Job ${job.id} in ${queueName} completed`);
  });
  
  queue.on('failed', (job, err) => {
    console.error(`Job ${job.id} in ${queueName} failed:`, err.message);
  });
  
  queue.on('stalled', (job) => {
    console.warn(`Job ${job.id} in ${queueName} stalled`);
  });
});

// Get queue statistics
async function getQueueStats() {
  const stats = {};
  
  for (const [name, queue] of Object.entries(queues)) {
    const waiting = await queue.getWaiting();
    const active = await queue.getActive();
    const completed = await queue.getCompleted();
    const failed = await queue.getFailed();
    
    stats[name] = {
      waiting: waiting.length,
      active: active.length,
      completed: completed.length,
      failed: failed.length
    };
  }
  
  return stats;
}

// Clean old jobs
async function cleanOldJobs() {
  for (const queue of Object.values(queues)) {
    await queue.clean(24 * 60 * 60 * 1000, 'completed'); // Clean completed jobs older than 24 hours
    await queue.clean(7 * 24 * 60 * 60 * 1000, 'failed'); // Clean failed jobs older than 7 days
  }
}

// Schedule cleanup every hour
setInterval(cleanOldJobs, 60 * 60 * 1000);

module.exports = {
  queues,
  addToQueue,
  getQueueStats,
  cleanOldJobs
};