import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Video, 
  Upload, 
  Download, 
  Settings, 
  Play, 
  Pause,
  RotateCcw,
  Clock,
  Film,
  Sparkles,
  RefreshCw,
  Heart,
  Share2,
  Eye,
  FileVideo,
  Sliders
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

interface GeneratedVideo {
  id: string;
  url: string;
  thumbnail: string;
  prompt: string;
  duration: number;
  style: string;
  resolution: string;
  timestamp: Date;
  liked: boolean;
  status: 'generating' | 'completed' | 'failed';
}

const VideoGeneration: React.FC = () => {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('cinematic');
  const [duration, setDuration] = useState(5);
  const [resolution, setResolution] = useState('720p');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideos, setGeneratedVideos] = useState<GeneratedVideo[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<GeneratedVideo | null>(null);
  const [playingVideo, setPlayingVideo] = useState<string | null>(null);

  const styles = [
    { id: 'cinematic', name: '电影风格', description: '电影级画质和色调' },
    { id: 'animation', name: '动画风格', description: '卡通动画效果' },
    { id: 'realistic', name: '写实风格', description: '真实摄影效果' },
    { id: 'artistic', name: '艺术风格', description: '艺术化处理' },
    { id: 'vintage', name: '复古风格', description: '怀旧复古效果' },
    { id: 'futuristic', name: '未来风格', description: '科幻未来感' },
  ];

  const resolutions = [
    { id: '480p', name: '480p', description: '标清 (854×480)' },
    { id: '720p', name: '720p', description: '高清 (1280×720)' },
    { id: '1080p', name: '1080p', description: '全高清 (1920×1080)' },
  ];

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    const newVideo: GeneratedVideo = {
      id: Date.now().toString(),
      url: '',
      thumbnail: `https://picsum.photos/320/180?random=${Date.now()}`,
      prompt,
      duration,
      style: selectedStyle,
      resolution,
      timestamp: new Date(),
      liked: false,
      status: 'generating',
    };

    setGeneratedVideos(prev => [newVideo, ...prev]);
    setSelectedVideo(newVideo);

    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 8000));
      
      // 更新视频状态为完成
      setGeneratedVideos(prev =>
        prev.map(video =>
          video.id === newVideo.id
            ? { 
                ...video, 
                status: 'completed',
                url: `https://sample-videos.com/zip/10/mp4/SampleVideo_${resolution === '1080p' ? '1280x720' : '640x360'}_1mb.mp4`
              }
            : video
        )
      );
    } catch (error) {
      console.error('生成失败:', error);
      setGeneratedVideos(prev =>
        prev.map(video =>
          video.id === newVideo.id
            ? { ...video, status: 'failed' }
            : video
        )
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleLike = (videoId: string) => {
    setGeneratedVideos(prev =>
      prev.map(video =>
        video.id === videoId ? { ...video, liked: !video.liked } : video
      )
    );
  };

  const handleDownload = (video: GeneratedVideo) => {
    if (video.status !== 'completed') return;
    // 模拟下载功能
    const link = document.createElement('a');
    link.href = video.url;
    link.download = `generated-video-${video.id}.mp4`;
    link.click();
  };

  const togglePlay = (videoId: string) => {
    setPlayingVideo(playingVideo === videoId ? null : videoId);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <Video className="w-8 h-8 text-primary-600" />
                AI 视频生成
              </h1>
              <p className="mt-2 text-gray-600">
                使用先进的AI技术，根据您的描述生成高质量视频内容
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
                    描述您想要的视频
                  </label>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="例如：一只小猫在花园里玩耍，阳光透过树叶洒下，慢镜头拍摄..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
                    rows={4}
                  />
                </div>

                {/* 风格选择 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    选择风格
                  </label>
                  <div className="grid grid-cols-1 gap-2">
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

                {/* 时长设置 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    视频时长: {duration}秒
                  </label>
                  <input
                    type="range"
                    min="3"
                    max="30"
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>3秒</span>
                    <span>30秒</span>
                  </div>
                </div>

                {/* 分辨率选择 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    分辨率
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {resolutions.map((res) => (
                      <button
                        key={res.id}
                        onClick={() => setResolution(res.id)}
                        className={`p-3 text-left border rounded-lg transition-all ${
                          resolution === res.id
                            ? 'border-primary-500 bg-primary-50 text-primary-700'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="font-medium text-sm">{res.name}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          {res.description}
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
                      <Film className="w-4 h-4 mr-2" />
                      生成视频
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
                    <li>• 描述动作和场景变化</li>
                    <li>• 指定镜头运动（推拉摇移）</li>
                    <li>• 描述光线和氛围</li>
                    <li>• 较长视频需要更多时间</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 主要内容区域 */}
          <div className="lg:col-span-2">
            {/* 当前生成结果 */}
            {selectedVideo && selectedVideo.status === 'generating' && (
              <Card className="mb-6">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <LoadingSpinner size="lg" />
                  <p className="mt-4 text-gray-600">正在生成您的视频...</p>
                  <p className="text-sm text-gray-500 mt-2">
                    这通常需要几分钟时间，请耐心等待
                  </p>
                  <div className="mt-4 bg-gray-100 rounded-lg p-4 w-full max-w-md">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="w-4 h-4" />
                      预计时长: {formatDuration(selectedVideo.duration)}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                      <Sliders className="w-4 h-4" />
                      分辨率: {selectedVideo.resolution}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {selectedVideo && selectedVideo.status === 'completed' && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>最新生成结果</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="relative group">
                    <div className="relative bg-black rounded-lg overflow-hidden">
                      <img
                        src={selectedVideo.thumbnail}
                        alt={selectedVideo.prompt}
                        className="w-full aspect-video object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Button
                          size="lg"
                          variant="secondary"
                          onClick={() => togglePlay(selectedVideo.id)}
                          className="bg-black bg-opacity-50 hover:bg-opacity-70 text-white border-white"
                        >
                          {playingVideo === selectedVideo.id ? (
                            <Pause className="w-6 h-6" />
                          ) : (
                            <Play className="w-6 h-6" />
                          )}
                        </Button>
                      </div>
                      <div className="absolute bottom-4 left-4 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                        {formatDuration(selectedVideo.duration)}
                      </div>
                    </div>
                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleLike(selectedVideo.id)}
                      >
                        <Heart className={`w-4 h-4 ${selectedVideo.liked ? 'fill-current text-red-500' : ''}`} />
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleDownload(selectedVideo)}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="secondary">
                        <Share2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-4">
                    <p className="text-sm text-gray-600">
                      <strong>提示词:</strong> {selectedVideo.prompt}
                    </p>
                    <div className="flex gap-4 mt-2 text-sm text-gray-500">
                      <span><strong>风格:</strong> {styles.find(s => s.id === selectedVideo.style)?.name}</span>
                      <span><strong>分辨率:</strong> {selectedVideo.resolution}</span>
                      <span><strong>时长:</strong> {formatDuration(selectedVideo.duration)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 历史记录 */}
            {generatedVideos.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileVideo className="w-5 h-5" />
                    生成历史 ({generatedVideos.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {generatedVideos.map((video) => (
                      <div
                        key={video.id}
                        className="relative group cursor-pointer"
                        onClick={() => setSelectedVideo(video)}
                      >
                        <div className="relative bg-black rounded-lg overflow-hidden">
                          <img
                            src={video.thumbnail}
                            alt={video.prompt}
                            className="w-full aspect-video object-cover"
                          />
                          
                          {/* 状态覆盖层 */}
                          {video.status === 'generating' && (
                            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                              <div className="text-center text-white">
                                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                                <p className="text-sm">生成中...</p>
                              </div>
                            </div>
                          )}
                          
                          {video.status === 'failed' && (
                            <div className="absolute inset-0 bg-red-500 bg-opacity-50 flex items-center justify-center">
                              <div className="text-center text-white">
                                <RotateCcw className="w-6 h-6 mx-auto mb-2" />
                                <p className="text-sm">生成失败</p>
                              </div>
                            </div>
                          )}
                          
                          {video.status === 'completed' && (
                            <>
                              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                                <Play className="w-8 h-8 text-white" />
                              </div>
                              <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
                                {formatDuration(video.duration)}
                              </div>
                              <div className="absolute bottom-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
                                {video.resolution}
                              </div>
                            </>
                          )}
                          
                          {/* 操作按钮 */}
                          {video.status === 'completed' && (
                            <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleLike(video.id);
                                }}
                              >
                                <Heart className={`w-3 h-3 ${video.liked ? 'fill-current text-red-500' : ''}`} />
                              </Button>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDownload(video);
                                }}
                              >
                                <Download className="w-3 h-3" />
                              </Button>
                            </div>
                          )}
                        </div>
                        
                        <div className="mt-2">
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {video.prompt}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {styles.find(s => s.id === video.style)?.name} • {video.timestamp.toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 空状态 */}
            {generatedVideos.length === 0 && !isGenerating && (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Video className="w-16 h-16 text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    开始创作您的第一个AI视频
                  </h3>
                  <p className="text-gray-500 text-center max-w-md">
                    在左侧输入您想要的视频描述，选择合适的风格和参数，然后点击生成按钮开始创作。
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

export default VideoGeneration;