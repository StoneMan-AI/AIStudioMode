import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Camera, 
  Video, 
  Wand2, 
  Sparkles, 
  Zap, 
  Users, 
  Clock, 
  Shield,
  ArrowRight,
  Check,
  Star
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';

const features = [
  {
    icon: <Camera className="h-8 w-8" />,
    title: 'AI 照片生成',
    description: '使用先进的AI技术，从文字描述生成高质量的照片',
    features: [
      '多种艺术风格',
      '高分辨率输出',
      '快速生成',
      '批量处理'
    ],
    color: 'from-blue-500 to-cyan-500'
  },
  {
    icon: <Video className="h-8 w-8" />,
    title: 'AI 视频生成',
    description: '创建令人惊叹的AI生成视频，支持多种动作和场景',
    features: [
      '动态场景生成',
      '多种视频格式',
      '自定义时长',
      '高清画质'
    ],
    color: 'from-purple-500 to-pink-500'
  },
  {
    icon: <Wand2 className="h-8 w-8" />,
    title: '虚拟试衣',
    description: '使用AI技术实现虚拟试衣，看看衣服穿在身上的效果',
    features: [
      '真实试衣效果',
      '多种服装类型',
      '身形适配',
      '即时预览'
    ],
    color: 'from-green-500 to-emerald-500'
  },
  {
    icon: <Users className="h-8 w-8" />,
    title: '人脸替换',
    description: '智能人脸替换技术，创造有趣的照片和视频',
    features: [
      '精准人脸识别',
      '自然融合效果',
      '批量处理',
      '隐私保护'
    ],
    color: 'from-orange-500 to-red-500'
  },
  {
    icon: <Sparkles className="h-8 w-8" />,
    title: '图像增强',
    description: '提升图像质量，包括超分辨率、去噪、色彩增强等',
    features: [
      '4K超分辨率',
      '智能去噪',
      '色彩优化',
      '细节增强'
    ],
    color: 'from-indigo-500 to-purple-500'
  },
  {
    icon: <Zap className="h-8 w-8" />,
    title: '模型训练',
    description: '训练专属的AI模型，创造独特的艺术风格',
    features: [
      '个性化训练',
      '风格迁移',
      '快速收敛',
      '模型管理'
    ],
    color: 'from-yellow-500 to-orange-500'
  }
];

const benefits = [
  {
    icon: <Clock className="h-6 w-6 text-blue-500" />,
    title: '快速高效',
    description: '秒级生成，大幅提升创作效率'
  },
  {
    icon: <Shield className="h-6 w-6 text-green-500" />,
    title: '安全可靠',
    description: '企业级安全保障，保护您的隐私数据'
  },
  {
    icon: <Star className="h-6 w-6 text-yellow-500" />,
    title: '专业品质',
    description: '商业级输出质量，满足专业需求'
  }
];

export const Features: React.FC = () => {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 via-white to-purple-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              强大的 <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">AI 功能</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              探索我们的全套AI工具，从图像生成到视频创作，从虚拟试衣到人脸替换，
              让创意无限可能
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="primary" size="lg" asChild>
                <Link to="/auth/register">
                  免费开始
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link to="/pricing">
                  查看定价
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              全面的AI工具套件
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              我们提供业界领先的AI技术，帮助您实现各种创意想法
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="group hover:shadow-xl transition-all duration-300 border-0 overflow-hidden">
                <CardContent className="p-6">
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${feature.color} flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {feature.description}
                  </p>
                  <ul className="space-y-2">
                    {feature.features.map((item, idx) => (
                      <li key={idx} className="flex items-center text-sm text-gray-600">
                        <Check className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              为什么选择我们？
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              我们致力于提供最优质的AI服务体验
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => (
              <div key={index} className="text-center">
                <div className="flex justify-center mb-4">
                  <div className="w-12 h-12 rounded-full bg-white shadow-lg flex items-center justify-center">
                    {benefit.icon}
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {benefit.title}
                </h3>
                <p className="text-gray-600">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technical Specs */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              技术规格
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              了解我们AI技术的详细参数和性能指标
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">4K</div>
              <div className="text-gray-600">最高输出分辨率</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">&lt;30s</div>
              <div className="text-gray-600">平均生成时间</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">99.9%</div>
              <div className="text-gray-600">服务可用性</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600 mb-2">24/7</div>
              <div className="text-gray-600">技术支持</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            准备开始您的AI创作之旅？
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            立即注册，体验强大的AI功能，释放您的创造力
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="secondary" size="lg" asChild>
              <Link to="/auth/register">
                免费注册
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" className="text-white border-white hover:bg-white hover:text-blue-600" asChild>
              <Link to="/pricing">
                查看定价方案
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Features;