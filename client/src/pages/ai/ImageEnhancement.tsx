import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  Upload, 
  Download, 
  Sparkles, 
  Image as ImageIcon, 
  Zap, 
  Settings, 
  History,
  ArrowLeft,
  RefreshCw,
  Eye,
  Trash2
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

interface EnhancementResult {
  id: string;
  originalImage: string;
  enhancedImage: string;
  enhancementType: string;
  timestamp: Date;
  settings: {
    upscaleFactor: number;
    denoiseLevel: number;
    sharpness: number;
    colorEnhancement: boolean;
  };
}

const ImageEnhancement: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [enhancedImage, setEnhancedImage] = useState<string | null>(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [enhancementType, setEnhancementType] = useState('auto');
  const [settings, setSettings] = useState({
    upscaleFactor: 2,
    denoiseLevel: 50,
    sharpness: 30,
    colorEnhancement: true
  });
  const [history, setHistory] = useState<EnhancementResult[]>([]);
  const [activeTab, setActiveTab] = useState<'enhance' | 'history'>('enhance');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
        setEnhancedImage(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEnhance = async () => {
    if (!selectedImage) return;

    setIsEnhancing(true);
    
    // 模拟AI图像增强处理
    setTimeout(() => {
      const result: EnhancementResult = {
        id: Date.now().toString(),
        originalImage: selectedImage,
        enhancedImage: selectedImage, // 在实际应用中，这里会是增强后的图像
        enhancementType,
        timestamp: new Date(),
        settings: { ...settings }
      };
      
      setEnhancedImage(selectedImage);
      setHistory(prev => [result, ...prev]);
      setIsEnhancing(false);
    }, 3000);
  };

  const downloadImage = (imageUrl: string, filename: string) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const clearHistory = () => {
    setHistory([]);
  };

  const enhancementTypes = [
    { id: 'auto', name: '自动增强', description: 'AI自动优化图像质量' },
    { id: 'upscale', name: '超分辨率', description: '提高图像分辨率和清晰度' },
    { id: 'denoise', name: '降噪处理', description: '去除图像噪点和模糊' },
    { id: 'colorize', name: '色彩增强', description: '优化色彩饱和度和对比度' },
    { id: 'restore', name: '老照片修复', description: '修复老旧或损坏的照片' }
  ];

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
                <Sparkles className="h-8 w-8 text-purple-600" />
                图像增强
              </h1>
              <p className="text-gray-600 mt-2">使用AI技术提升图像质量和清晰度</p>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
            <button
              onClick={() => setActiveTab('enhance')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'enhance'
                  ? 'bg-white text-purple-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Zap className="h-4 w-4 inline mr-2" />
              图像增强
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'history'
                  ? 'bg-white text-purple-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <History className="h-4 w-4 inline mr-2" />
              历史记录 ({history.length})
            </button>
          </div>
        </div>

        {activeTab === 'enhance' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Panel - Upload and Settings */}
            <div className="space-y-6">
              {/* Image Upload */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5" />
                    上传图像
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-purple-400 transition-colors"
                  >
                    {selectedImage ? (
                      <div className="space-y-4">
                        <img
                          src={selectedImage}
                          alt="Selected"
                          className="max-w-full h-32 object-contain mx-auto rounded"
                        />
                        <p className="text-sm text-gray-600">点击更换图像</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <ImageIcon className="h-12 w-12 text-gray-400 mx-auto" />
                        <div>
                          <p className="text-lg font-medium text-gray-900">上传图像</p>
                          <p className="text-sm text-gray-600">支持 JPG, PNG, WebP 格式</p>
                        </div>
                      </div>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </CardContent>
              </Card>

              {/* Enhancement Type */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    增强类型
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {enhancementTypes.map((type) => (
                      <label key={type.id} className="flex items-start space-x-3 cursor-pointer">
                        <input
                          type="radio"
                          name="enhancementType"
                          value={type.id}
                          checked={enhancementType === type.id}
                          onChange={(e) => setEnhancementType(e.target.value)}
                          className="mt-1"
                        />
                        <div>
                          <div className="font-medium text-gray-900">{type.name}</div>
                          <div className="text-sm text-gray-600">{type.description}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Advanced Settings */}
              <Card>
                <CardHeader>
                  <CardTitle>高级设置</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      放大倍数: {settings.upscaleFactor}x
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="4"
                      step="1"
                      value={settings.upscaleFactor}
                      onChange={(e) => setSettings(prev => ({ ...prev, upscaleFactor: parseInt(e.target.value) }))}
                      className="w-full"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      降噪强度: {settings.denoiseLevel}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={settings.denoiseLevel}
                      onChange={(e) => setSettings(prev => ({ ...prev, denoiseLevel: parseInt(e.target.value) }))}
                      className="w-full"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      锐化程度: {settings.sharpness}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={settings.sharpness}
                      onChange={(e) => setSettings(prev => ({ ...prev, sharpness: parseInt(e.target.value) }))}
                      className="w-full"
                    />
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="colorEnhancement"
                      checked={settings.colorEnhancement}
                      onChange={(e) => setSettings(prev => ({ ...prev, colorEnhancement: e.target.checked }))}
                    />
                    <label htmlFor="colorEnhancement" className="text-sm font-medium text-gray-700">
                      色彩增强
                    </label>
                  </div>
                </CardContent>
              </Card>

              {/* Enhance Button */}
              <Button
                onClick={handleEnhance}
                disabled={!selectedImage || isEnhancing}
                className="w-full"
                size="lg"
              >
                {isEnhancing ? (
                  <>
                    <LoadingSpinner className="mr-2 h-4 w-4" />
                    增强中...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    开始增强
                  </>
                )}
              </Button>
            </div>

            {/* Right Panel - Results */}
            <div className="lg:col-span-2">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Eye className="h-5 w-5" />
                      增强结果
                    </span>
                    {enhancedImage && (
                      <Button
                        onClick={() => downloadImage(enhancedImage, 'enhanced-image.png')}
                        variant="outline"
                        size="sm"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        下载
                      </Button>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isEnhancing ? (
                    <div className="flex flex-col items-center justify-center h-96 space-y-4">
                      <LoadingSpinner className="h-8 w-8" />
                      <p className="text-gray-600">正在使用AI增强图像...</p>
                      <div className="w-64 bg-gray-200 rounded-full h-2">
                        <div className="bg-purple-600 h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
                      </div>
                    </div>
                  ) : enhancedImage ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">原始图像</h4>
                          <img
                            src={selectedImage!}
                            alt="Original"
                            className="w-full rounded-lg border"
                          />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">增强后</h4>
                          <img
                            src={enhancedImage}
                            alt="Enhanced"
                            className="w-full rounded-lg border"
                          />
                        </div>
                      </div>
                      
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <h4 className="font-medium text-green-900 mb-2">增强完成</h4>
                        <p className="text-green-700 text-sm">
                          图像已成功增强，质量和清晰度得到显著提升。
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-96 text-gray-500">
                      <ImageIcon className="h-16 w-16 mb-4" />
                      <p className="text-lg font-medium">等待图像上传</p>
                      <p className="text-sm">上传图像后开始增强处理</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">增强历史</h2>
              {history.length > 0 && (
                <Button onClick={clearHistory} variant="outline" size="sm">
                  <Trash2 className="h-4 w-4 mr-2" />
                  清空历史
                </Button>
              )}
            </div>

            {history.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <History className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">暂无增强记录</h3>
                  <p className="text-gray-600">开始增强图像后，历史记录将显示在这里</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {history.map((result) => (
                  <Card key={result.id} className="overflow-hidden">
                    <div className="aspect-video bg-gray-100">
                      <img
                        src={result.enhancedImage}
                        alt="Enhanced result"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-sm font-medium text-purple-600">
                          {enhancementTypes.find(t => t.id === result.enhancementType)?.name}
                        </span>
                        <span className="text-xs text-gray-500">
                          {result.timestamp.toLocaleDateString()}
                        </span>
                      </div>
                      <div className="text-xs text-gray-600 space-y-1">
                        <div>放大: {result.settings.upscaleFactor}x</div>
                        <div>降噪: {result.settings.denoiseLevel}%</div>
                        <div>锐化: {result.settings.sharpness}%</div>
                      </div>
                      <Button
                        onClick={() => downloadImage(result.enhancedImage, `enhanced-${result.id}.png`)}
                        variant="outline"
                        size="sm"
                        className="w-full mt-3"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        下载
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageEnhancement;