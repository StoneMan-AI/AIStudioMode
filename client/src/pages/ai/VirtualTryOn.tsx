import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Shirt, 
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
  Palette,
  Zap
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

interface TryOnResult {
  id: string;
  originalImage: string;
  clothingImage: string;
  resultImage: string;
  clothingType: string;
  timestamp: Date;
  liked: boolean;
  status: 'processing' | 'completed' | 'failed';
}

const VirtualTryOn: React.FC = () => {
  const navigate = useNavigate();
  const personImageRef = useRef<HTMLInputElement>(null);
  const clothingImageRef = useRef<HTMLInputElement>(null);
  
  const [personImage, setPersonImage] = useState<string | null>(null);
  const [clothingImage, setClothingImage] = useState<string | null>(null);
  const [selectedClothingType, setSelectedClothingType] = useState('top');
  const [isProcessing, setIsProcessing] = useState(false);
  const [tryOnResults, setTryOnResults] = useState<TryOnResult[]>([]);
  const [selectedResult, setSelectedResult] = useState<TryOnResult | null>(null);

  const clothingTypes = [
    { id: 'top', name: '上衣', description: '衬衫、T恤、外套等' },
    { id: 'dress', name: '连衣裙', description: '各种款式连衣裙' },
    { id: 'pants', name: '裤子', description: '长裤、短裤、牛仔裤' },
    { id: 'shoes', name: '鞋子', description: '运动鞋、高跟鞋等' },
    { id: 'accessories', name: '配饰', description: '帽子、眼镜、包包' },
  ];

  const sampleClothing = [
    { id: '1', name: '白色衬衫', type: 'top', image: 'https://picsum.photos/200/250?random=1' },
    { id: '2', name: '牛仔外套', type: 'top', image: 'https://picsum.photos/200/250?random=2' },
    { id: '3', name: '花裙', type: 'dress', image: 'https://picsum.photos/200/250?random=3' },
    { id: '4', name: '黑色长裤', type: 'pants', image: 'https://picsum.photos/200/250?random=4' },
    { id: '5', name: '运动鞋', type: 'shoes', image: 'https://picsum.photos/200/250?random=5' },
    { id: '6', name: '棒球帽', type: 'accessories', image: 'https://picsum.photos/200/250?random=6' },
  ];

  const handlePersonImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPersonImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClothingImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setClothingImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSampleClothingSelect = (clothing: typeof sampleClothing[0]) => {
    setClothingImage(clothing.image);
    setSelectedClothingType(clothing.type);
  };

  const handleTryOn = async () => {
    if (!personImage || !clothingImage) return;

    setIsProcessing(true);
    const newResult: TryOnResult = {
      id: Date.now().toString(),
      originalImage: personImage,
      clothingImage: clothingImage,
      resultImage: '',
      clothingType: selectedClothingType,
      timestamp: new Date(),
      liked: false,
      status: 'processing',
    };

    setTryOnResults(prev => [newResult, ...prev]);
    setSelectedResult(newResult);

    try {
      // 模拟AI处理
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      // 更新结果
      setTryOnResults(prev =>
        prev.map(result =>
          result.id === newResult.id
            ? { 
                ...result, 
                status: 'completed',
                resultImage: `https://picsum.photos/400/600?random=${Date.now()}`
              }
            : result
        )
      );
    } catch (error) {
      console.error('试穿失败:', error);
      setTryOnResults(prev =>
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
    setTryOnResults(prev =>
      prev.map(result =>
        result.id === resultId ? { ...result, liked: !result.liked } : result
      )
    );
  };

  const handleDownload = (result: TryOnResult) => {
    if (result.status !== 'completed') return;
    // 模拟下载功能
    const link = document.createElement('a');
    link.href = result.resultImage;
    link.download = `virtual-tryon-${result.id}.jpg`;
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
                <Shirt className="w-8 h-8 text-primary-600" />
                虚拟试穿
              </h1>
              <p className="mt-2 text-gray-600">
                上传您的照片和服装图片，AI将为您生成试穿效果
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 控制面板 */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  试穿设置
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* 人物照片上传 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    上传人物照片
                  </label>
                  <div
                    onClick={() => personImageRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-primary-500 transition-colors"
                  >
                    {personImage ? (
                      <img
                        src={personImage}
                        alt="Person"
                        className="w-full h-32 object-cover rounded-lg"
                      />
                    ) : (
                      <div>
                        <User className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">点击上传人物照片</p>
                        <p className="text-xs text-gray-500 mt-1">
                          建议全身照，正面拍摄
                        </p>
                      </div>
                    )}
                  </div>
                  <input
                    ref={personImageRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePersonImageUpload}
                    className="hidden"
                  />
                </div>

                {/* 服装类型选择 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    服装类型
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {clothingTypes.map((type) => (
                      <button
                        key={type.id}
                        onClick={() => setSelectedClothingType(type.id)}
                        className={`p-3 text-left border rounded-lg transition-all ${
                          selectedClothingType === type.id
                            ? 'border-primary-500 bg-primary-50 text-primary-700'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="font-medium text-sm">{type.name}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          {type.description}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 服装照片上传 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    上传服装照片
                  </label>
                  <div
                    onClick={() => clothingImageRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-primary-500 transition-colors"
                  >
                    {clothingImage ? (
                      <img
                        src={clothingImage}
                        alt="Clothing"
                        className="w-full h-32 object-cover rounded-lg"
                      />
                    ) : (
                      <div>
                        <Shirt className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">点击上传服装照片</p>
                        <p className="text-xs text-gray-500 mt-1">
                          建议白色背景，清晰展示
                        </p>
                      </div>
                    )}
                  </div>
                  <input
                    ref={clothingImageRef}
                    type="file"
                    accept="image/*"
                    onChange={handleClothingImageUpload}
                    className="hidden"
                  />
                </div>

                {/* 试穿按钮 */}
                <Button
                  onClick={handleTryOn}
                  disabled={!personImage || !clothingImage || isProcessing}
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
                      <Zap className="w-4 h-4 mr-2" />
                      开始试穿
                    </>
                  )}
                </Button>

                {/* 快速提示 */}
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    使用技巧
                  </h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• 人物照片建议全身正面拍摄</li>
                    <li>• 服装图片背景越简单越好</li>
                    <li>• 选择合适的服装类型</li>
                    <li>• 光线充足的照片效果更佳</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 主要内容区域 */}
          <div className="lg:col-span-2">
            {/* 样品服装选择 */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="w-5 h-5" />
                  样品服装
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                  {sampleClothing.map((clothing) => (
                    <div
                      key={clothing.id}
                      onClick={() => handleSampleClothingSelect(clothing)}
                      className="cursor-pointer group"
                    >
                      <div className="relative">
                        <img
                          src={clothing.image}
                          alt={clothing.name}
                          className="w-full aspect-[4/5] object-cover rounded-lg shadow-sm group-hover:shadow-md transition-shadow"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100">
                          <Button size="sm" variant="secondary">
                            选择
                          </Button>
                        </div>
                      </div>
                      <p className="text-xs text-gray-600 mt-2 text-center">
                        {clothing.name}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* 当前处理结果 */}
            {selectedResult && selectedResult.status === 'processing' && (
              <Card className="mb-6">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <LoadingSpinner size="lg" />
                  <p className="mt-4 text-gray-600">正在处理试穿效果...</p>
                  <p className="text-sm text-gray-500 mt-2">
                    AI正在分析人物和服装，请稍候
                  </p>
                </CardContent>
              </Card>
            )}

            {selectedResult && selectedResult.status === 'completed' && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>试穿结果</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    {/* 原始照片 */}
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">原始照片</h4>
                      <img
                        src={selectedResult.originalImage}
                        alt="Original"
                        className="w-full aspect-[3/4] object-cover rounded-lg"
                      />
                    </div>
                    
                    {/* 服装照片 */}
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">选择服装</h4>
                      <img
                        src={selectedResult.clothingImage}
                        alt="Clothing"
                        className="w-full aspect-[3/4] object-cover rounded-lg"
                      />
                    </div>
                    
                    {/* 试穿结果 */}
                    <div className="relative group">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">试穿效果</h4>
                      <img
                        src={selectedResult.resultImage}
                        alt="Result"
                        className="w-full aspect-[3/4] object-cover rounded-lg"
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
            {tryOnResults.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ImageIcon className="w-5 h-5" />
                    试穿历史 ({tryOnResults.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {tryOnResults.map((result) => (
                      <div
                        key={result.id}
                        className="relative group cursor-pointer"
                        onClick={() => setSelectedResult(result)}
                      >
                        {result.status === 'completed' ? (
                          <img
                            src={result.resultImage}
                            alt="Try-on result"
                            className="w-full aspect-[3/4] object-cover rounded-lg shadow-sm hover:shadow-md transition-shadow"
                          />
                        ) : result.status === 'processing' ? (
                          <div className="w-full aspect-[3/4] bg-gray-100 rounded-lg flex items-center justify-center">
                            <div className="text-center">
                              <RefreshCw className="w-6 h-6 animate-spin text-gray-400 mx-auto mb-2" />
                              <p className="text-xs text-gray-500">处理中</p>
                            </div>
                          </div>
                        ) : (
                          <div className="w-full aspect-[3/4] bg-red-100 rounded-lg flex items-center justify-center">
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
                            {clothingTypes.find(t => t.id === result.clothingType)?.name} • {result.timestamp.toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 空状态 */}
            {tryOnResults.length === 0 && !isProcessing && (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Shirt className="w-16 h-16 text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    开始您的虚拟试穿体验
                  </h3>
                  <p className="text-gray-500 text-center max-w-md">
                    上传您的照片和想要试穿的服装图片，AI将为您生成逼真的试穿效果。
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

export default VirtualTryOn;