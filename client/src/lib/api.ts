import axios from 'axios';
import type { AxiosInstance, AxiosResponse } from 'axios';
import { toast } from 'react-hot-toast';

// Types
import type {
  User,
  Task,
  SubscriptionPlan,
  StylePackage,
  VideoAction,
  UploadedPhoto,
  ApiResponse,
  PaginatedResponse,
  LoginForm,
  RegisterForm,
  PhotoGenerationForm,
  VideoGenerationForm,
  TryOnClothesForm,
  FaceSwapForm,
  UpscaleForm,
  ZoomOutForm,
  ModelTrainingForm
} from '../types';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        } else if (error.response?.status >= 500) {
          toast.error('Server error. Please try again later.');
        } else if (error.response?.data?.error) {
          toast.error(error.response.data.error);
        } else if (error.message) {
          toast.error(error.message);
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async login(data: LoginForm): Promise<{ user: User; token: string }> {
    const response = await this.client.post('/auth/login', data);
    return response.data;
  }

  async register(data: RegisterForm): Promise<{ user: User; token: string }> {
    const response = await this.client.post('/auth/register', data);
    return response.data;
  }

  async googleAuth(token: string): Promise<{ user: User; token: string }> {
    const response = await this.client.post('/auth/google', { token });
    return response.data;
  }

  async verifyEmail(token: string): Promise<ApiResponse> {
    const response = await this.client.post('/auth/verify-email', { token });
    return response.data;
  }

  async resendVerification(): Promise<ApiResponse> {
    const response = await this.client.post('/auth/resend-verification');
    return response.data;
  }

  async forgotPassword(email: string): Promise<ApiResponse> {
    const response = await this.client.post('/auth/forgot-password', { email });
    return response.data;
  }

  async resetPassword(token: string, password: string): Promise<ApiResponse> {
    const response = await this.client.post('/auth/reset-password', { token, password });
    return response.data;
  }

  async getMe(): Promise<User> {
    const response = await this.client.get('/auth/me');
    return response.data;
  }

  // User endpoints
  async updateProfile(data: Partial<User>): Promise<User> {
    const response = await this.client.put('/users/profile', data);
    return response.data;
  }

  async updatePreferences(preferences: any): Promise<User> {
    const response = await this.client.put('/users/preferences', preferences);
    return response.data;
  }

  async deleteAccount(): Promise<ApiResponse> {
    const response = await this.client.delete('/users/account');
    return response.data;
  }

  // Subscription endpoints
  async getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    const response = await this.client.get('/subscription/plans');
    return response.data.plans;
  }

  async createCheckoutSession(planId: string): Promise<{ url: string }> {
    const response = await this.client.post('/subscription/create-checkout-session', { planId });
    return response.data;
  }

  async getSubscription(): Promise<any> {
    const response = await this.client.get('/subscription');
    return response.data;
  }

  async cancelSubscription(): Promise<ApiResponse> {
    const response = await this.client.post('/subscription/cancel');
    return response.data;
  }

  async reactivateSubscription(): Promise<ApiResponse> {
    const response = await this.client.post('/subscription/reactivate');
    return response.data;
  }

  async createBillingPortalSession(): Promise<{ url: string }> {
    const response = await this.client.post('/subscription/billing-portal');
    return response.data;
  }

  // Upload endpoints
  async uploadPhotos(photos: File[]): Promise<{ photos: UploadedPhoto[]; failed: any[] }> {
    const formData = new FormData();
    photos.forEach((photo) => {
      formData.append('photos', photo);
    });

    const response = await this.client.post('/upload/photos', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async uploadTempPhoto(photo: File): Promise<{ photo: UploadedPhoto }> {
    const formData = new FormData();
    formData.append('photo', photo);

    const response = await this.client.post('/upload/temp', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async deletePhoto(filename: string): Promise<ApiResponse> {
    const response = await this.client.delete(`/upload/photo/${filename}`);
    return response.data;
  }

  // AI endpoints
  async getStylePackages(): Promise<{ packages: StylePackage[] }> {
    const response = await this.client.get('/ai/style-packages');
    return response.data;
  }

  async getVideoActions(): Promise<{ actions: VideoAction[] }> {
    const response = await this.client.get('/ai/video-actions');
    return response.data;
  }

  async generatePhotos(data: PhotoGenerationForm): Promise<{ taskId: string; estimatedDuration: number }> {
    // First upload photos
    const uploadResult = await this.uploadPhotos(data.photos);
    
    // Then create generation task
    const response = await this.client.post('/ai/generate-photos', {
      photos: uploadResult.photos.map(p => p.url),
      stylePackage: data.stylePackage,
      quantity: data.quantity,
      quality: data.quality,
    });
    return response.data;
  }

  async generateVideo(data: VideoGenerationForm): Promise<{ taskId: string; estimatedDuration: number }> {
    // First upload photo
    const uploadResult = await this.uploadTempPhoto(data.photo);
    
    // Then create generation task
    const response = await this.client.post('/ai/generate-video', {
      photo: uploadResult.photo.url,
      action: data.action,
      quality: data.quality,
    });
    return response.data;
  }

  async tryOnClothes(data: TryOnClothesForm): Promise<{ taskId: string; estimatedDuration: number }> {
    // Upload both photos
    const photoUpload = await this.uploadTempPhoto(data.photo);
    const clothingUpload = await this.uploadTempPhoto(data.clothing);
    
    const response = await this.client.post('/ai/try-on-clothes', {
      photo: photoUpload.photo.url,
      clothing: clothingUpload.photo.url,
      quality: data.quality,
    });
    return response.data;
  }

  async faceSwap(data: FaceSwapForm): Promise<{ taskId: string; estimatedDuration: number }> {
    // Upload both photos
    const sourceUpload = await this.uploadTempPhoto(data.sourcePhoto);
    const targetUpload = await this.uploadTempPhoto(data.targetPhoto);
    
    const response = await this.client.post('/ai/face-swap', {
      sourcePhoto: sourceUpload.photo.url,
      targetPhoto: targetUpload.photo.url,
      quality: data.quality,
    });
    return response.data;
  }

  async upscaleImage(data: UpscaleForm): Promise<{ taskId: string; estimatedDuration: number }> {
    const uploadResult = await this.uploadTempPhoto(data.photo);
    
    const response = await this.client.post('/ai/upscale', {
      photo: uploadResult.photo.url,
      scale: data.scale,
    });
    return response.data;
  }

  async zoomOut(data: ZoomOutForm): Promise<{ taskId: string; estimatedDuration: number }> {
    const uploadResult = await this.uploadTempPhoto(data.photo);
    
    const response = await this.client.post('/ai/zoom-out', {
      photo: uploadResult.photo.url,
      quality: data.quality,
    });
    return response.data;
  }

  async trainModel(data: ModelTrainingForm): Promise<{ taskId: string; modelId: string; estimatedDuration: number }> {
    const uploadResult = await this.uploadPhotos(data.photos);
    
    const response = await this.client.post('/ai/train-model', {
      photos: uploadResult.photos.map(p => p.url),
      modelName: data.modelName,
      description: data.description,
    });
    return response.data;
  }

  // Task endpoints
  async getTask(taskId: string): Promise<Task> {
    const response = await this.client.get(`/ai/task/${taskId}`);
    return response.data;
  }

  async getTasks(params?: {
    page?: number;
    limit?: number;
    type?: string;
    status?: string;
  }): Promise<PaginatedResponse<Task>> {
    const response = await this.client.get('/ai/tasks', { params });
    return response.data;
  }

  async cancelTask(taskId: string): Promise<ApiResponse> {
    const response = await this.client.post(`/ai/task/${taskId}/cancel`);
    return response.data;
  }

  // Utility methods
  setAuthToken(token: string) {
    localStorage.setItem('token', token);
  }

  removeAuthToken() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  getAuthToken(): string | null {
    return localStorage.getItem('token');
  }
}

export const api = new ApiClient();
export default api;