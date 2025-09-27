import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  Upload, 
  Play, 
  Pause, 
  Square, 
  Brain, 
  Settings, 
  History,
  ArrowLeft,
  Download,
  Eye,
  Trash2,
  AlertCircle,
  CheckCircle,
  Clock,
  Zap
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

interface TrainingData {
  id: string;
  name: string;
  file: File;
  preview?: string;
}

interface TrainingJob {
  id: string;
  name: string;
  modelType: string;
  status: 'pending' | 'training' | 'completed' | 'failed';
  progress: number;
  startTime: Date;
  endTime?: Date;
  datasetSize: number;
  epochs: number;
  accuracy?: number;
  loss?: number;
}

const ModelTraining: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'train' | 'jobs' | 'models'>('train');
  const [modelName, setModelName] = useState('');
  const [modelType, setModelType] = useState('image-classification');
  const [trainingData, setTrainingData] = useState<TrainingData[]>([]);
  const [trainingParams, setTrainingParams] = useState({
    epochs: 10,
    batchSize: 32,
    learningRate: 0.001,
    validationSplit: 0.2
  });
  const [trainingJobs, setTrainingJobs] = useState<TrainingJob[]>([
    {
      id: '1',
      name: '人脸识别模型 v1',
      modelType: 'face-recognition',
      status: 'completed',
      progress: 100,
      startTime: new Date(Date.now() - 86400000),
      endTime: new Date(Date.now() - 3600000),
      datasetSize: 1000,
      epochs: 20,
      accuracy: 94.5,
      loss: 0.12
    },
    {
      id: '2',
      name: '风格转换模型',
      modelType: 'style-transfer',
      status: 'training',
      progress: 65,
      startTime: new Date(Date.now() - 7200000),
      datasetSize: 500,
      epochs: 15
    }
  ]);
  const [currentJob, setCurrentJob] = useState<TrainingJob | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDataUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    files.forEach(file => {
      const newData: TrainingData = {
        id: Date.now().toString() + Math.random(),
        name: file.name,
        file
      };

      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          newData.preview = e.target?.result as string;
          setTrainingData(prev => [...prev, newData]);
        };
        reader.readAsDataURL(file);
      } else {
        setTrainingData(prev => [...prev, newData]);
      }
    });
  };

  const removeTrainingData = (id: string) => {
    setTrainingData(prev => prev.filter(data => data.id !== id));
  };

  const startTraining = () => {
    if (!modelName || trainingData.length === 0) return;

    const newJob: TrainingJob = {
      id: Date.now().toString(),
      name: modelName,
      modelType,
      status: 'training',
      progress: 0,
      startTime: new Date(),
      datasetSize: trainingData.length,
      epochs: trainingParams.epochs
    };

    setTrainingJobs(prev => [newJob, ...prev]);
    setCurrentJob(newJob);

    // 模拟训练进度
    const interval = setInterval(() => {
      setTrainingJobs(prev => prev.map(job => {
        if (job.id === newJob.id && job.status === 'training') {
          const newProgress = Math.min(job.progress + Math.random() * 10, 100);
          if (newProgress >= 100) {
            clearInterval(interval);
            return {
              ...job,
              status: 'completed',
              progress: 100,
              endTime: new Date(),
              accuracy: 85 + Math.random() * 10,
              loss: Math.random() * 0.5
            };
          }
          return { ...job, progress: newProgress };
        }
        return job;
      }));
    }, 1000);
  };

  const stopTraining = (jobId: string) => {
    setTrainingJobs(prev => prev.map(job => 
      job.id === jobId ? { ...job, status: 'failed', endTime: new Date() } : job
    ));
    if (currentJob?.id === jobId) {
      setCurrentJob(null);
    }
  };

  const deleteJob = (jobId: string) => {
    setTrainingJobs(prev => prev.filter(job => job.id !== jobId));
  };

  const modelTypes = [
    { id: 'image-classification', name: '图像分类', description: '识别和分类图像内容' },
    { id: 'object-detection', name: '目标检测', description: '检测图像中的物体位置' },
    { id: 'face-recognition', name: '人脸识别', description: '识别和验证人脸身份' },
    { id: 'style-transfer', name: '风格转换', description: '将艺术风格应用到图像' },
    { id: 'text-generation', name: '文本生成', description: '生成自然语言文本' },
    { id: 'custom', name: '自定义模型', description: '根据需求定制模型架构' }
  ];

  const getStatusIcon = (status: TrainingJob['status']) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'training':
        return <LoadingSpinner className="h-4 w-4 text-blue-500" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
    }
  };

  const getStatusColor = (status: TrainingJob['status']) => {
    switch (status) {
      case 'pending':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'training':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'completed':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'failed':
        return 'text-red-600 bg-red-50 border-red-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Link to="/dashboard" className="text-gray-600 hover:text-gray-900">
              <ArrowLeft className="h-6 w-6" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <Brain className="h-8 w-8 text-purple-600" />
                模型训练
              </h1>
              <p className="text-gray-600 mt-2">训练自定义AI模型，满足特定业务需求</p>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
            <button
              onClick={() => setActiveTab('train')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'train'
                  ? 'bg-white text-purple-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Zap className="h-4 w-4 inline mr-2" />
              开始训练
            </button>
            <button
              onClick={() => setActiveTab('jobs')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'jobs'
                  ? 'bg-white text-purple-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <History className="h-4 w-4 inline mr-2" />
              训练任务 ({trainingJobs.length})
            </button>
            <button
              onClick={() => setActiveTab('models')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'models'
                  ? 'bg-white text-purple-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Brain className="h-4 w-4 inline mr-2" />
              我的模型
            </button>
          </div>
        </div>

        {activeTab === 'train' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Panel - Configuration */}
            <div className="space-y-6">
              {/* Model Configuration */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    模型配置
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      模型名称
                    </label>
                    <Input
                      value={modelName}
                      onChange={(e) => setModelName(e.target.value)}
                      placeholder="输入模型名称"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      模型类型
                    </label>
                    <select
                      value={modelType}
                      onChange={(e) => setModelType(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      {modelTypes.map((type) => (
                        <option key={type.id} value={type.id}>
                          {type.name}
                        </option>
                      ))}
                    </select>
                    <p className="text-sm text-gray-600 mt-1">
                      {modelTypes.find(t => t.id === modelType)?.description}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Training Parameters */}
              <Card>
                <CardHeader>
                  <CardTitle>训练参数</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      训练轮数 (Epochs): {trainingParams.epochs}
                    </label>
                    <input
                      type="range"
                      min="5"
                      max="100"
                      value={trainingParams.epochs}
                      onChange={(e) => setTrainingParams(prev => ({ ...prev, epochs: parseInt(e.target.value) }))}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      批次大小 (Batch Size): {trainingParams.batchSize}
                    </label>
                    <input
                      type="range"
                      min="8"
                      max="128"
                      step="8"
                      value={trainingParams.batchSize}
                      onChange={(e) => setTrainingParams(prev => ({ ...prev, batchSize: parseInt(e.target.value) }))}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      学习率: {trainingParams.learningRate}
                    </label>
                    <input
                      type="range"
                      min="0.0001"
                      max="0.01"
                      step="0.0001"
                      value={trainingParams.learningRate}
                      onChange={(e) => setTrainingParams(prev => ({ ...prev, learningRate: parseFloat(e.target.value) }))}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      验证集比例: {Math.round(trainingParams.validationSplit * 100)}%
                    </label>
                    <input
                      type="range"
                      min="0.1"
                      max="0.3"
                      step="0.05"
                      value={trainingParams.validationSplit}
                      onChange={(e) => setTrainingParams(prev => ({ ...prev, validationSplit: parseFloat(e.target.value) }))}
                      className="w-full"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Start Training Button */}
              <Button
                onClick={startTraining}
                disabled={!modelName || trainingData.length === 0}
                className="w-full"
                size="lg"
              >
                <Play className="mr-2 h-4 w-4" />
                开始训练
              </Button>
            </div>

            {/* Right Panel - Data Upload and Preview */}
            <div className="lg:col-span-2 space-y-6">
              {/* Data Upload */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5" />
                    训练数据 ({trainingData.length} 个文件)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-purple-400 transition-colors"
                  >
                    <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <div>
                      <p className="text-lg font-medium text-gray-900">上传训练数据</p>
                      <p className="text-sm text-gray-600">支持图像、文本、CSV等格式</p>
                    </div>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    onChange={handleDataUpload}
                    className="hidden"
                  />

                  {trainingData.length > 0 && (
                    <div className="mt-6">
                      <h4 className="font-medium text-gray-900 mb-3">已上传的数据</h4>
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {trainingData.map((data) => (
                          <div key={data.id} className="relative group">
                            <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                              {data.preview ? (
                                <img
                                  src={data.preview}
                                  alt={data.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <span className="text-xs text-gray-500 text-center p-2">
                                    {data.name}
                                  </span>
                                </div>
                              )}
                            </div>
                            <button
                              onClick={() => removeTrainingData(data.id)}
                              className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Current Training Progress */}
              {currentJob && currentJob.status === 'training' && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <LoadingSpinner className="h-5 w-5" />
                        训练进行中
                      </span>
                      <Button
                        onClick={() => stopTraining(currentJob.id)}
                        variant="outline"
                        size="sm"
                      >
                        <Square className="h-4 w-4 mr-2" />
                        停止训练
                      </Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm text-gray-600 mb-2">
                          <span>进度</span>
                          <span>{Math.round(currentJob.progress)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${currentJob.progress}%` }}
                          ></div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">模型名称:</span>
                          <div className="font-medium">{currentJob.name}</div>
                        </div>
                        <div>
                          <span className="text-gray-600">数据集大小:</span>
                          <div className="font-medium">{currentJob.datasetSize} 个样本</div>
                        </div>
                        <div>
                          <span className="text-gray-600">训练轮数:</span>
                          <div className="font-medium">{currentJob.epochs} epochs</div>
                        </div>
                        <div>
                          <span className="text-gray-600">开始时间:</span>
                          <div className="font-medium">{currentJob.startTime.toLocaleTimeString()}</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        {activeTab === 'jobs' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">训练任务</h2>
            </div>

            {trainingJobs.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <History className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">暂无训练任务</h3>
                  <p className="text-gray-600">开始训练模型后，任务记录将显示在这里</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {trainingJobs.map((job) => (
                  <Card key={job.id}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          {getStatusIcon(job.status)}
                          <div>
                            <h3 className="font-semibold text-gray-900">{job.name}</h3>
                            <p className="text-sm text-gray-600">
                              {modelTypes.find(t => t.id === job.modelType)?.name}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(job.status)}`}>
                            {job.status === 'pending' && '等待中'}
                            {job.status === 'training' && '训练中'}
                            {job.status === 'completed' && '已完成'}
                            {job.status === 'failed' && '失败'}
                          </span>
                          {job.status === 'training' && (
                            <Button
                              onClick={() => stopTraining(job.id)}
                              variant="outline"
                              size="sm"
                            >
                              <Square className="h-4 w-4" />
                            </Button>
                          )}
                          <Button
                            onClick={() => deleteJob(job.id)}
                            variant="outline"
                            size="sm"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      {job.status === 'training' && (
                        <div className="mb-4">
                          <div className="flex justify-between text-sm text-gray-600 mb-2">
                            <span>训练进度</span>
                            <span>{Math.round(job.progress)}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${job.progress}%` }}
                            ></div>
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">数据集:</span>
                          <div className="font-medium">{job.datasetSize} 个样本</div>
                        </div>
                        <div>
                          <span className="text-gray-600">训练轮数:</span>
                          <div className="font-medium">{job.epochs} epochs</div>
                        </div>
                        <div>
                          <span className="text-gray-600">开始时间:</span>
                          <div className="font-medium">{job.startTime.toLocaleString()}</div>
                        </div>
                        <div>
                          <span className="text-gray-600">
                            {job.status === 'completed' ? '完成时间:' : '预计完成:'}
                          </span>
                          <div className="font-medium">
                            {job.endTime ? job.endTime.toLocaleString() : '计算中...'}
                          </div>
                        </div>
                      </div>

                      {job.status === 'completed' && job.accuracy && (
                        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-green-700">准确率:</span>
                              <div className="font-medium text-green-900">{job.accuracy.toFixed(1)}%</div>
                            </div>
                            <div>
                              <span className="text-green-700">损失值:</span>
                              <div className="font-medium text-green-900">{job.loss?.toFixed(3)}</div>
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'models' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">我的模型</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trainingJobs
                .filter(job => job.status === 'completed')
                .map((job) => (
                  <Card key={job.id}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Brain className="h-5 w-5 text-purple-600" />
                        {job.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="text-sm">
                          <span className="text-gray-600">类型:</span>
                          <div className="font-medium">
                            {modelTypes.find(t => t.id === job.modelType)?.name}
                          </div>
                        </div>
                        
                        <div className="text-sm">
                          <span className="text-gray-600">准确率:</span>
                          <div className="font-medium text-green-600">{job.accuracy?.toFixed(1)}%</div>
                        </div>
                        
                        <div className="text-sm">
                          <span className="text-gray-600">训练完成:</span>
                          <div className="font-medium">{job.endTime?.toLocaleDateString()}</div>
                        </div>

                        <div className="flex gap-2 pt-2">
                          <Button variant="outline" size="sm" className="flex-1">
                            <Eye className="h-4 w-4 mr-2" />
                            查看详情
                          </Button>
                          <Button variant="outline" size="sm" className="flex-1">
                            <Download className="h-4 w-4 mr-2" />
                            下载
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              
              {trainingJobs.filter(job => job.status === 'completed').length === 0 && (
                <div className="col-span-full">
                  <Card>
                    <CardContent className="text-center py-12">
                      <Brain className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">暂无已完成的模型</h3>
                      <p className="text-gray-600">完成模型训练后，模型将显示在这里</p>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ModelTraining;