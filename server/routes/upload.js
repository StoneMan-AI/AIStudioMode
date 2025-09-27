const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const sharp = require('sharp');
const { v4: uuidv4 } = require('uuid');

const { authMiddleware, requireEmailVerification } = require('../middleware/auth');

const router = express.Router();

// Ensure upload directories exist
const uploadDirs = [
  'uploads/photos',
  'uploads/temp',
  'uploads/models',
  'uploads/clothing',
  'generated/photos',
  'generated/videos',
  'generated/thumbnails',
  'generated/tryon',
  'generated/faceswap',
  'generated/upscale',
  'generated/zoomout',
  'generated/models'
];

async function ensureDirectories() {
  for (const dir of uploadDirs) {
    try {
      await fs.mkdir(dir, { recursive: true });
    } catch (error) {
      console.error(`Error creating directory ${dir}:`, error);
    }
  }
}

ensureDirectories();

// File filter for images
const imageFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, and WebP images are allowed.'), false);
  }
};

// Storage configuration for photos
const photoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/photos');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

// Storage configuration for temporary files
const tempStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/temp');
  },
  filename: (req, file, cb) => {
    const uniqueName = `temp_${uuidv4()}_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

// Multer configurations
const uploadPhoto = multer({
  storage: photoStorage,
  fileFilter: imageFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 20 // Maximum 20 files at once
  }
});

const uploadTemp = multer({
  storage: tempStorage,
  fileFilter: imageFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 1 // Single file for temporary uploads
  }
});

// Content moderation (basic implementation)
async function moderateImage(imagePath) {
  try {
    // Basic image validation using Sharp
    const metadata = await sharp(imagePath).metadata();
    
    // Check image dimensions
    if (metadata.width < 256 || metadata.height < 256) {
      throw new Error('Image too small. Minimum size is 256x256 pixels.');
    }
    
    if (metadata.width > 4096 || metadata.height > 4096) {
      throw new Error('Image too large. Maximum size is 4096x4096 pixels.');
    }
    
    // Check file size
    const stats = await fs.stat(imagePath);
    if (stats.size > 10 * 1024 * 1024) {
      throw new Error('File size too large. Maximum size is 10MB.');
    }
    
    // TODO: Implement actual content moderation using AI service
    // This would check for inappropriate content, faces, etc.
    
    return {
      approved: true,
      metadata: {
        width: metadata.width,
        height: metadata.height,
        format: metadata.format,
        size: stats.size
      }
    };
  } catch (error) {
    return {
      approved: false,
      error: error.message
    };
  }
}

// Generate thumbnail
async function generateThumbnail(imagePath, outputPath, size = 256) {
  try {
    await sharp(imagePath)
      .resize(size, size, {
        fit: 'cover',
        position: 'center'
      })
      .jpeg({ quality: 80 })
      .toFile(outputPath);
    
    return outputPath;
  } catch (error) {
    console.error('Error generating thumbnail:', error);
    throw error;
  }
}

// Upload photos for AI generation
router.post('/photos', [authMiddleware, requireEmailVerification], uploadPhoto.array('photos', 20), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No photos uploaded' });
    }
    
    const uploadedPhotos = [];
    const failedPhotos = [];
    
    for (const file of req.files) {
      try {
        // Moderate image content
        const moderation = await moderateImage(file.path);
        
        if (!moderation.approved) {
          // Delete rejected file
          await fs.unlink(file.path);
          failedPhotos.push({
            filename: file.originalname,
            error: moderation.error
          });
          continue;
        }
        
        // Generate thumbnail
        const thumbnailPath = path.join('uploads/photos', `thumb_${file.filename}`);
        await generateThumbnail(file.path, thumbnailPath);
        
        const photoData = {
          id: uuidv4(),
          filename: file.filename,
          originalName: file.originalname,
          path: file.path,
          url: `/uploads/photos/${file.filename}`,
          thumbnail: `/uploads/photos/thumb_${file.filename}`,
          size: file.size,
          mimetype: file.mimetype,
          metadata: moderation.metadata,
          uploadedAt: new Date()
        };
        
        uploadedPhotos.push(photoData);
      } catch (error) {
        console.error('Error processing photo:', error);
        
        // Clean up file on error
        try {
          await fs.unlink(file.path);
        } catch (unlinkError) {
          console.error('Error deleting file:', unlinkError);
        }
        
        failedPhotos.push({
          filename: file.originalname,
          error: error.message
        });
      }
    }
    
    res.json({
      message: `Successfully uploaded ${uploadedPhotos.length} photos`,
      photos: uploadedPhotos,
      failed: failedPhotos,
      total: req.files.length,
      successful: uploadedPhotos.length,
      failed_count: failedPhotos.length
    });
  } catch (error) {
    console.error('Upload photos error:', error);
    
    // Clean up uploaded files on error
    if (req.files) {
      for (const file of req.files) {
        try {
          await fs.unlink(file.path);
        } catch (unlinkError) {
          console.error('Error deleting file:', unlinkError);
        }
      }
    }
    
    res.status(500).json({ error: 'Failed to upload photos' });
  }
});

// Upload single photo for temporary use
router.post('/temp', [authMiddleware, requireEmailVerification], uploadTemp.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No photo uploaded' });
    }
    
    // Moderate image content
    const moderation = await moderateImage(req.file.path);
    
    if (!moderation.approved) {
      // Delete rejected file
      await fs.unlink(req.file.path);
      return res.status(400).json({ error: moderation.error });
    }
    
    // Generate thumbnail
    const thumbnailPath = path.join('uploads/temp', `thumb_${req.file.filename}`);
    await generateThumbnail(req.file.path, thumbnailPath);
    
    const photoData = {
      id: uuidv4(),
      filename: req.file.filename,
      originalName: req.file.originalname,
      path: req.file.path,
      url: `/uploads/temp/${req.file.filename}`,
      thumbnail: `/uploads/temp/thumb_${req.file.filename}`,
      size: req.file.size,
      mimetype: req.file.mimetype,
      metadata: moderation.metadata,
      uploadedAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // Expires in 24 hours
    };
    
    res.json({
      message: 'Photo uploaded successfully',
      photo: photoData
    });
  } catch (error) {
    console.error('Upload temp photo error:', error);
    
    // Clean up uploaded file on error
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting file:', unlinkError);
      }
    }
    
    res.status(500).json({ error: 'Failed to upload photo' });
  }
});

// Get uploaded photo
router.get('/photo/:filename', authMiddleware, async (req, res) => {
  try {
    const { filename } = req.params;
    const photoPath = path.join('uploads/photos', filename);
    
    // Check if file exists
    try {
      await fs.access(photoPath);
    } catch (error) {
      return res.status(404).json({ error: 'Photo not found' });
    }
    
    // Set appropriate headers
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache for 24 hours
    
    res.sendFile(path.resolve(photoPath));
  } catch (error) {
    console.error('Get photo error:', error);
    res.status(500).json({ error: 'Failed to get photo' });
  }
});

// Delete uploaded photo
router.delete('/photo/:filename', authMiddleware, async (req, res) => {
  try {
    const { filename } = req.params;
    const photoPath = path.join('uploads/photos', filename);
    const thumbnailPath = path.join('uploads/photos', `thumb_${filename}`);
    
    // Delete main file
    try {
      await fs.unlink(photoPath);
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw error;
      }
    }
    
    // Delete thumbnail
    try {
      await fs.unlink(thumbnailPath);
    } catch (error) {
      if (error.code !== 'ENOENT') {
        console.warn('Thumbnail not found:', error.message);
      }
    }
    
    res.json({ message: 'Photo deleted successfully' });
  } catch (error) {
    console.error('Delete photo error:', error);
    res.status(500).json({ error: 'Failed to delete photo' });
  }
});

// Clean up temporary files (run periodically)
async function cleanupTempFiles() {
  try {
    const tempDir = 'uploads/temp';
    const files = await fs.readdir(tempDir);
    const now = new Date();
    
    for (const file of files) {
      const filePath = path.join(tempDir, file);
      const stats = await fs.stat(filePath);
      
      // Delete files older than 24 hours
      if (now - stats.mtime > 24 * 60 * 60 * 1000) {
        await fs.unlink(filePath);
        console.log(`Deleted expired temp file: ${file}`);
      }
    }
  } catch (error) {
    console.error('Error cleaning up temp files:', error);
  }
}

// Schedule cleanup every hour
setInterval(cleanupTempFiles, 60 * 60 * 1000);

// Error handling middleware for multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large. Maximum size is 10MB.' });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({ error: 'Too many files. Maximum is 20 files.' });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({ error: 'Unexpected file field.' });
    }
  }
  
  if (error.message.includes('Invalid file type')) {
    return res.status(400).json({ error: error.message });
  }
  
  next(error);
});

module.exports = router;