// User types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  emailVerified: boolean;
  createdAt: string;
  subscription?: Subscription;
  usage: UserUsage;
  preferences: UserPreferences;
}

export interface UserUsage {
  aiPhotos: {
    used: number;
    limit: number;
    resetDate: string;
  };
  aiModels: {
    used: number;
    limit: number;
    models: AIModel[];
  };
}

export interface UserPreferences {
  notifications: {
    email: boolean;
    taskComplete: boolean;
    marketing: boolean;
  };
  defaultQuality: 'standard' | 'high';
  autoDownload: boolean;
}

// Subscription types
export interface Subscription {
  id: string;
  planId: 'starter' | 'pro' | 'premium' | 'ultra';
  status: 'active' | 'canceled' | 'past_due' | 'unpaid';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  stripeSubscriptionId: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  interval: 'month' | 'year';
  features: string[];
  limits: {
    aiPhotos: number;
    aiModels: number;
    videoGeneration: boolean;
    tryOnClothes: boolean;
    faceSwap: boolean;
    upscale: boolean;
    zoomOut: boolean;
    commercialUse: boolean;
    priority: 'low' | 'medium' | 'high' | 'highest';
    processingSpeed: 'slow' | 'medium' | 'fast' | 'fastest';
  };
  stripePriceId: string;
}

// AI Model types
export interface AIModel {
  id: string;
  name: string;
  description?: string;
  status: 'training' | 'ready' | 'failed';
  trainedAt?: string;
  sampleImages?: string[];
  createdAt: string;
}

// Task types
export interface Task {
  taskId: string;
  type: 'photo_generation' | 'video_generation' | 'try_on_clothes' | 'face_swap' | 'upscale' | 'zoom_out' | 'model_training';
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  currentStep?: number;
  totalSteps?: number;
  estimatedDuration?: number;
  actualDuration?: number;
  createdAt: string;
  completedAt?: string;
  results?: TaskResult[];
  thumbnails?: string[];
  errorMessage?: string;
}

export interface TaskResult {
  id: string;
  url: string;
  thumbnail: string;
  metadata: {
    width: number;
    height: number;
    format: string;
    size?: number;
  };
}

// Style Package types
export interface StylePackage {
  id: string;
  name: string;
  description: string;
  category: 'professional' | 'lifestyle' | 'seasonal' | 'fashion';
  samples: string[];
}

// Video Action types
export interface VideoAction {
  id: string;
  name: string;
  description: string;
  duration: string;
  requiredTier: string;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Form types
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
}

export interface PhotoGenerationForm {
  photos: File[];
  stylePackage: string;
  quantity: number;
  quality: 'standard' | 'high';
}

export interface VideoGenerationForm {
  photo: File;
  action: string;
  quality: 'standard' | 'high';
}

export interface TryOnClothesForm {
  photo: File;
  clothing: File;
  quality: 'standard' | 'high';
}

export interface FaceSwapForm {
  sourcePhoto: File;
  targetPhoto: File;
  quality: 'standard' | 'high';
}

export interface UpscaleForm {
  photo: File;
  scale: 2 | 3 | 4;
}

export interface ZoomOutForm {
  photo: File;
  quality: 'standard' | 'high';
}

export interface ModelTrainingForm {
  photos: File[];
  modelName: string;
  description?: string;
}

// Upload types
export interface UploadedPhoto {
  id: string;
  filename: string;
  originalName: string;
  url: string;
  thumbnail: string;
  size: number;
  mimetype: string;
  metadata: {
    width: number;
    height: number;
    format: string;
  };
  uploadedAt: string;
}

// Auth types
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Navigation types
export interface NavItem {
  name: string;
  href: string;
  icon?: React.ComponentType<any>;
  current?: boolean;
}

// Dashboard types
export interface DashboardStats {
  totalPhotosGenerated: number;
  totalModels: number;
  remainingCredits: number;
  activeTasks: number;
}

// Notification types
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}