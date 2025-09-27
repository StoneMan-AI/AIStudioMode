import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  Upload, 
  Download, 
  Settings, 
  User,
  Camera,
  RotateCcw,
  Sparkles,
  RefreshCw,
  Heart,
  Share2,
  Eye,
  Image as ImageIcon,
  Shuffle,
  AlertTriangle,
  Shield
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

interface FaceSwapResult {
  id: string;
  sourceImage: string;
  targetImage: string;
  resultImage: string;
  timestamp: Date;
  liked: boolean;
  status: 'processing' | 'completed' | 'failed';
}

const FaceReplacement: React.FC = () => {
  const navigate = useNavigate();
  const sourceImageRef = useRef<HTMLInputElement>(null);
  const targetImageRef = useRef<HTMLInputElement>(null);
  
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [targetImage, setTargetImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [swapResults, setSwapResults] = useState<FaceSwapResult[]>([]);
  const [selectedResult, setSelectedResult] = useState<FaceSwapResult | null>(null);
  const [showEthicsWarning, setShowEthicsWarning] = useState(true);

  const sampleFaces = [
    { id: '1', name: '样本1', image: 'https://picsum.photos/200/200?random=11' },
    { id: '2', name: '样本2', image: 'https://picsum.photos/200/200?random=12' },
    { id: '3', name: '样本3', image: 'https://picsum.photos/200/200?random=13' },
    { id: '4', name: '样本4', image: 'https://picsum.photos/200/200?random=14' },
    { id: '5', name: '样本5', image: 'https://picsum.photos/200/200?random=15' },
    { id: '6', name: '样本6', image: 'https://picsum.photos/200/200?random=16' },
  ];

  const handleSourceImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSourceImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTargetImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setTargetImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSampleFaceSelect = (face: typeof sampleFaces[0], isSource: boolean) => {
    if (isSource) {
      setSourceImage(face.image);
    } else {
      setTargetImage(face.image);
    }
  };

  const handleFaceSwap = async () => {
    if (!sourceImage || !targetImage) return;

    setIsProcessing(true);
    const newResult: FaceSwapResult = {
      id: Date.now().toString(),
      sourceImage: sourceImage,
      targetImage: targetImage,
      resultImage: '',
      timestamp: new Date(),
      liked: false,
      status: 'processing',
    };

    setSwapResults(prev => [newResult, ...prev]);
    setSelectedResult(newResult);

    try {
      // 模拟AI处理
      await new Promise(resolve => setTimeout(resolve, 6000));
      
      // 更新结果
      setSwapResults(prev =>
        prev.map(result =>
          result.id === newResult.id
            ? { 
                ...result, 
                status: 'completed',
                resultImage: `https://picsum.photos/400/400?random=${Date.now()}`
              }
            : result
        )
      );
    } catch (error) {
      console.error('换脸失败:', error);
      setSwapResults(prev =>
        prev.map(result =>
          result.id === newResult.id
            ? { ...result, status: 'failed' }
            : result
        )
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleLike = (resultId: string) => {
    setSwapResults(prev =>
      prev.map(result =>
        result.id === resultId ? { ...result, liked: !result.liked } : result
      )
    );
  };

  const handleDownload = (result: FaceSwapResult) => {
    if (result.status !== 'completed') return;
    // 模拟下载功能
    const link = document.createElement('a');
    link.href = result.resultImage;
    link.download = `face-swap-${result.id}.jpg`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <Users className="w-8 h-8 text-primary-600" />
                AI 换脸
              </h1>
              <p className="mt-2 text-gray-600">
                使用先进的AI技术进行人脸替换，创造有趣的效果
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => navigate('/dashboard')}
            >
              返回仪表板
            </Button>
          </div>
        </div>

        {/* 伦理警告 */}
        {showEthicsWarning && (
          <Card className="mb-6 border-orange-200 bg-orange-50">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <AlertTriangle className="w-6 h-6 text-orange-600 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <h3 className="font-semibold text-orange-900 mb-2">
                    使用须知与伦理声明
                  </h3>
                  <div className="text-sm text-orange-800 space-y-2">
                    <p>• 请确保您有权使用所上传的所有图片</p>
                    <p>• 禁止用于欺诈、诽谤或其他非法目的</p>
                    <p>• 生成的内容仅供娱乐和创意用途</p>
                    <p>• 请尊重他人隐私，不要未经同意使用他人照片</p>
                    <p>• 我们保留监控和限制滥用行为的权利</p>
                  </div>
                  <div className="flex gap-3 mt-4">
                    <Button
                      size="sm"
                      onClick={() => setShowEthicsWarning(false)}
                    >
                      我已了解并同意
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate('/dashboard')}
                    >
                      返回
                    </Button>
                  </div>
                </div>
                <button
                  onClick={() => setShowEthicsWarning(false)}
                  className="text-orange-600 hover:text-orange-800"
                >
                  ×
                </button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 控制面板 */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  换脸设置
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* 源脸照片上传 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    源脸照片（要替换的脸）
                  </label>
                  <div
                    onClick={() => sourceImageRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-primary-500 transition-colors"
                  >
                    {sourceImage ? (
                      <img
                        src={sourceImage}
                        alt="Source face"
                        className="w-full h-32 object-cover rounded-lg"
                      />
                    ) : (
                      <div>
                        <User className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">点击上传源脸照片</p>
                        <p className="text-xs text-gray-500 mt-1">
                          清晰的正面照片效果最佳
                        </p>
                      </div>
                    )}
                  </div>
                  <input
                    ref={sourceImageRef}
                    type="file"
                    accept="image/*"
                    onChange={handleSourceImageUpload}
                    className="hidden"
                  />
                </div>

                {/* 目标照片上传 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    目标照片（要换到的照片）
                  </label>
                  <div
                    onClick={() => targetImageRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-primary-500 transition-colors"
                  >
                    {targetImage ? (
                      <img
                        src={targetImage}
                        alt="Target image"
                        className="w-full h-32 object-cover rounded-lg"
                      />
                    ) : (
                      <div>
                        <Camera className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">点击上传目标照片</p>
                        <p className="text-xs text-gray-500 mt-1">
                          包含要替换人脸的照片
                        </p>
                      </div>
                    )}
                  </div>
                  <input
                    ref={targetImageRef}
                    type="file"
                    accept="image/*"
                    onChange={handleTargetImageUpload}
                    className="hidden"
                  />
                </div>

                {/* 换脸按钮 */}
                <Button
                  onClick={handleFaceSwap}
                  disabled={!sourceImage || !targetImage || isProcessing}
                  className="w-full"
                  size="lg"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      处理中...
                    </>
                  ) : (
                    <>
                      <Shuffle className="w-4 h-4 mr-2" />
                      开始换脸
                    </>
                  )}
                </Button>

                {/* 安全提示 */}
                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-medium text-green-900 mb-2 flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    安全保障
                  </h4>
                  <ul className="text-sm text-green-800 space-y-1">
                    <li>• 所有处理均在本地完成</li>
                    <li>• 不会保存您的原始照片</li>
                    <li>• 支持一键删除生成结果</li>
                    <li>• 严格遵守隐私保护政策</li>
                  </ul>
                </div>

                {/* 使用技巧 */}
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    使用技巧
                  </h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• 使用高清晰度的正面照片</li>
                    <li>• 确保人脸清晰可见</li>
                    <li>• 避免过度化妆或遮挡</li>
                    <li>• 光线均匀的照片效果更好</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 主要内容区域 */}
          <div className="lg:col-span-2">
            {/* 样本人脸选择 */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ImageIcon className="w-5 h-5" />
                  样本人脸
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-3">选择作为源脸：</p>
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                    {sampleFaces.map((face) => (
                      <div
                        key={`source-${face.id}`}
                        onClick={() => handleSampleFaceSelect(face, true)}
                        className="cursor-pointer group"
                      >
                        <div className="relative">
                          <img
                            src={face.image}
                            alt={face.name}
                            className="w-full aspect-square object-cover rounded-lg shadow-sm group-hover:shadow-md transition-shadow"
                          />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100">
                            <Button size="sm" variant="secondary">
                              选择
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <p className="text-sm text-gray-600 mb-3">选择作为目标照片：</p>
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                    {sampleFaces.map((face) => (
                      <div
                        key={`target-${face.id}`}
                        onClick={() => handleSampleFaceSelect(face, false)}
                        className="cursor-pointer group"
                      >
                        <div className="relative">
                          <img
                            src={face.image}
                            alt={face.name}
                            className="w-full aspect-square object-cover rounded-lg shadow-sm group-hover:shadow-md transition-shadow"
                          />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100">
                            <Button size="sm" variant="secondary">
                              选择
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 当前处理结果 */}
            {selectedResult && selectedResult.status === 'processing' && (
              <Card className="mb-6">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <LoadingSpinner size="lg" />
                  <p className="mt-4 text-gray-600">正在处理换脸效果...</p>
                  <p className="text-sm text-gray-500 mt-2">
                    AI正在分析面部特征，请稍候
                  </p>
                </CardContent>
              </Card>
            )}

            {selectedResult && selectedResult.status === 'completed' && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>换脸结果</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    {/* 源脸 */}
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">源脸</h4>
                      <img
                        src={selectedResult.sourceImage}
                        alt="Source"
                        className="w-full aspect-square object-cover rounded-lg"
                      />
                    </div>
                    
                    {/* 目标照片 */}
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">目标照片</h4>
                      <img
                        src={selectedResult.targetImage}
                        alt="Target"
                        className="w-full aspect-square object-cover rounded-lg"
                      />
                    </div>
                    
                    {/* 换脸结果 */}
                    <div className="relative group">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">换脸结果</h4>
                      <img
                        src={selectedResult.resultImage}
                        alt="Result"
                        className="w-full aspect-square object-cover rounded-lg"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 mt-6">
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleLike(selectedResult.id)}
                          >
                            <Heart className={`w-4 h-4 ${selectedResult.liked ? 'fill-current text-red-500' : ''}`} />
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleDownload(selectedResult)}
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="secondary">
                            <Share2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 历史记录 */}
            {swapResults.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ImageIcon className="w-5 h-5" />
                    换脸历史 ({swapResults.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {swapResults.map((result) => (
                      <div
                        key={result.id}
                        className="relative group cursor-pointer"
                        onClick={() => setSelectedResult(result)}
                      >
                        {result.status === 'completed' ? (
                          <img
                            src={result.resultImage}
                            alt="Face swap result"
                            className="w-full aspect-square object-cover rounded-lg shadow-sm hover:shadow-md transition-shadow"
                          />
                        ) : result.status === 'processing' ? (
                          <div className="w-full aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                            <div className="text-center">
                              <RefreshCw className="w-6 h-6 animate-spin text-gray-400 mx-auto mb-2" />
                              <p className="text-xs text-gray-500">处理中</p>
                            </div>
                          </div>
                        ) : (
                          <div className="w-full aspect-square bg-red-100 rounded-lg flex items-center justify-center">
                            <div className="text-center">
                              <RotateCcw className="w-6 h-6 text-red-400 mx-auto mb-2" />
                              <p className="text-xs text-red-500">处理失败</p>
                            </div>
                          </div>
                        )}
                        
                        {result.status === 'completed' && (
                          <>
                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100">
                              <Eye className="w-6 h-6 text-white" />
                            </div>
                            <div className="absolute top-2 right-2">
                              {result.liked && (
                                <Heart className="w-4 h-4 fill-current text-red-500" />
                              )}
                            </div>
                          </>
                        )}
                        
                        <div className="mt-2">
                          <p className="text-xs text-gray-500">
                            {result.timestamp.toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 空状态 */}
            {swapResults.length === 0 && !isProcessing && (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Users className="w-16 h-16 text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    开始您的AI换脸体验
                  </h3>
                  <p className="text-gray-500 text-center max-w-md">
                    上传源脸照片和目标照片，AI将为您生成逼真的换脸效果。请确保遵守使用规范。
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FaceReplacement;