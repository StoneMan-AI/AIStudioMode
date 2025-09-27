import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Camera, 
  Upload, 
  Download, 
  Settings, 
  Wand2, 
  Image as ImageIcon,
  Palette,
  Sparkles,
  RefreshCw,
  Heart,
  Share2,
  Eye
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  style: string;
  timestamp: Date;
  liked: boolean;
}

const PhotoGeneration: React.FC = () => {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('realistic');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null);

  const styles = [
    { id: 'realistic', name: '写实风格', description: '逼真的照片效果' },
    { id: 'artistic', name: '艺术风格', description: '艺术化处理' },
    { id: 'cartoon', name: '卡通风格', description: '卡通动漫效果' },
    { id: 'oil-painting', name: '油画风格', description: '油画艺术效果' },
    { id: 'watercolor', name: '水彩风格', description: '水彩画效果' },
    { id: 'sketch', name: '素描风格', description: '铅笔素描效果' },
  ];

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const newImage: GeneratedImage = {
        id: Date.now().toString(),
        url: `https://picsum.photos/512/512?random=${Date.now()}`,
        prompt,
        style: selectedStyle,
        timestamp: new Date(),
        liked: false,
      };

      setGeneratedImages(prev => [newImage, ...prev]);
      setSelectedImage(newImage);
    } catch (error) {
      console.error('生成失败:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleLike = (imageId: string) => {
    setGeneratedImages(prev =>
      prev.map(img =>
        img.id === imageId ? { ...img, liked: !img.liked } : img
      )
    );
  };

  const handleDownload = (image: GeneratedImage) => {
    // 模拟下载功能
    const link = document.createElement('a');
    link.href = image.url;
    link.download = `generated-image-${image.id}.jpg`;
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
                <Camera className="w-8 h-8 text-primary-600" />
                AI 图片生成
              </h1>
              <p className="mt-2 text-gray-600">
                使用先进的AI技术，根据您的描述生成高质量图片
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
                  生成设置
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* 提示词输入 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    描述您想要的图片
                  </label>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="例如：一只可爱的小猫坐在花园里，阳光明媚，高清摄影..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
                    rows={4}
                  />
                </div>

                {/* 风格选择 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    选择风格
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {styles.map((style) => (
                      <button
                        key={style.id}
                        onClick={() => setSelectedStyle(style.id)}
                        className={`p-3 text-left border rounded-lg transition-all ${
                          selectedStyle === style.id
                            ? 'border-primary-500 bg-primary-50 text-primary-700'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="font-medium text-sm">{style.name}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          {style.description}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 生成按钮 */}
                <Button
                  onClick={handleGenerate}
                  disabled={!prompt.trim() || isGenerating}
                  className="w-full"
                  size="lg"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      生成中...
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4 mr-2" />
                      生成图片
                    </>
                  )}
                </Button>

                {/* 快速提示 */}
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    提示技巧
                  </h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• 描述越详细，生成效果越好</li>
                    <li>• 可以指定颜色、光线、构图等</li>
                    <li>• 尝试不同的艺术风格</li>
                    <li>• 使用形容词增强效果</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 主要内容区域 */}
          <div className="lg:col-span-2">
            {/* 当前生成结果 */}
            {isGenerating && (
              <Card className="mb-6">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <LoadingSpinner size="lg" />
                  <p className="mt-4 text-gray-600">正在生成您的图片...</p>
                  <p className="text-sm text-gray-500 mt-2">
                    这通常需要几秒钟时间
                  </p>
                </CardContent>
              </Card>
            )}

            {selectedImage && !isGenerating && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>最新生成结果</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="relative group">
                    <img
                      src={selectedImage.url}
                      alt={selectedImage.prompt}
                      className="w-full rounded-lg shadow-lg"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleLike(selectedImage.id)}
                        >
                          <Heart className={`w-4 h-4 ${selectedImage.liked ? 'fill-current text-red-500' : ''}`} />
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleDownload(selectedImage)}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="secondary">
                          <Share2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4">
                    <p className="text-sm text-gray-600">
                      <strong>提示词:</strong> {selectedImage.prompt}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      <strong>风格:</strong> {styles.find(s => s.id === selectedImage.style)?.name}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 历史记录 */}
            {generatedImages.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ImageIcon className="w-5 h-5" />
                    生成历史 ({generatedImages.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {generatedImages.map((image) => (
                      <div
                        key={image.id}
                        className="relative group cursor-pointer"
                        onClick={() => setSelectedImage(image)}
                      >
                        <img
                          src={image.url}
                          alt={image.prompt}
                          className="w-full aspect-square object-cover rounded-lg shadow-sm hover:shadow-md transition-shadow"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100">
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleLike(image.id);
                              }}
                            >
                              <Heart className={`w-3 h-3 ${image.liked ? 'fill-current text-red-500' : ''}`} />
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDownload(image);
                              }}
                            >
                              <Download className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                        <div className="absolute top-2 right-2">
                          {image.liked && (
                            <Heart className="w-4 h-4 fill-current text-red-500" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 空状态 */}
            {generatedImages.length === 0 && !isGenerating && (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Camera className="w-16 h-16 text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    开始创作您的第一张AI图片
                  </h3>
                  <p className="text-gray-500 text-center max-w-md">
                    在左侧输入您想要的图片描述，选择合适的风格，然后点击生成按钮开始创作。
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

export default PhotoGeneration;