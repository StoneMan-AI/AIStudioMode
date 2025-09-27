import React from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Image,
  Video,
  Shirt,
  Users,
  Clock,
  TrendingUp,
  Star,
  Download,
  Eye,
  Heart,
  Share2,
  Plus,
  ArrowRight,
  Calendar,
  Activity
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';

const stats = [
  {
    title: '总生成次数',
    value: '1,234',
    change: '+12%',
    trend: 'up',
    icon: <Image className="h-5 w-5" />
  },
  {
    title: '本月使用量',
    value: '89',
    change: '+23%',
    trend: 'up',
    icon: <Activity className="h-5 w-5" />
  },
  {
    title: '剩余额度',
    value: '411',
    change: '-5%',
    trend: 'down',
    icon: <Clock className="h-5 w-5" />
  },
  {
    title: '收藏作品',
    value: '67',
    change: '+8%',
    trend: 'up',
    icon: <Heart className="h-5 w-5" />
  }
];

const recentProjects = [
  {
    id: 1,
    title: '时尚写真',
    type: 'photo',
    thumbnail: '/api/placeholder/300/200',
    createdAt: '2小时前',
    views: 45,
    likes: 12,
    status: 'completed'
  },
  {
    id: 2,
    title: '产品展示视频',
    type: 'video',
    thumbnail: '/api/placeholder/300/200',
    createdAt: '1天前',
    views: 128,
    likes: 34,
    status: 'completed'
  },
  {
    id: 3,
    title: '虚拟试衣',
    type: 'tryOn',
    thumbnail: '/api/placeholder/300/200',
    createdAt: '2天前',
    views: 89,
    likes: 23,
    status: 'processing'
  },
  {
    id: 4,
    title: '人像美化',
    type: 'photo',
    thumbnail: '/api/placeholder/300/200',
    createdAt: '3天前',
    views: 156,
    likes: 45,
    status: 'completed'
  }
];

const quickActions = [
  {
    title: '生成照片',
    description: '使用AI创建精美照片',
    icon: <Image className="h-6 w-6" />,
    color: 'from-blue-500 to-blue-600',
    href: '/generate/photo'
  },
  {
    title: '生成视频',
    description: '创建动态视频内容',
    icon: <Video className="h-6 w-6" />,
    color: 'from-purple-500 to-purple-600',
    href: '/generate/video'
  },
  {
    title: '虚拟试衣',
    description: '体验AI试衣功能',
    icon: <Shirt className="h-6 w-6" />,
    color: 'from-pink-500 to-pink-600',
    href: '/generate/try-on'
  },
  {
    title: '人脸替换',
    description: '智能人脸替换技术',
    icon: <Users className="h-6 w-6" />,
    color: 'from-green-500 to-green-600',
    href: '/generate/face-swap'
  }
];

const getTypeIcon = (type: string) => {
  switch (type) {
    case 'photo':
      return <Image className="h-4 w-4" />;
    case 'video':
      return <Video className="h-4 w-4" />;
    case 'tryOn':
      return <Shirt className="h-4 w-4" />;
    default:
      return <Image className="h-4 w-4" />;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'completed':
      return 'text-green-600 bg-green-100';
    case 'processing':
      return 'text-yellow-600 bg-yellow-100';
    case 'failed':
      return 'text-red-600 bg-red-100';
    default:
      return 'text-gray-600 bg-gray-100';
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'completed':
      return '已完成';
    case 'processing':
      return '处理中';
    case 'failed':
      return '失败';
    default:
      return '未知';
  }
};

export const Dashboard: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            欢迎回来！
          </h1>
          <p className="text-gray-600">
            管理您的AI创作项目，查看使用统计和最新作品
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">
                      {stat.title}
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stat.value}
                    </p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg">
                    {stat.icon}
                  </div>
                </div>
                <div className="mt-4 flex items-center">
                  <TrendingUp className={`h-4 w-4 mr-1 ${
                    stat.trend === 'up' ? 'text-green-500' : 'text-red-500'
                  }`} />
                  <span className={`text-sm font-medium ${
                    stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {stat.change}
                  </span>
                  <span className="text-sm text-gray-600 ml-1">
                    vs 上月
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Plus className="h-5 w-5 mr-2" />
                  快速操作
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {quickActions.map((action, index) => (
                  <Link
                    key={index}
                    to={action.href}
                    className="block p-4 rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all group"
                  >
                    <div className="flex items-center">
                      <div className={`p-2 rounded-lg bg-gradient-to-r ${action.color} text-white mr-3`}>
                        {action.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                          {action.title}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {action.description}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-blue-600 transition-colors" />
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>

            {/* Usage Chart Placeholder */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  使用统计
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">统计图表</p>
                    <p className="text-sm text-gray-500">显示最近30天的使用情况</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Projects */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center">
                  <Calendar className="h-5 w-5 mr-2" />
                  最近项目
                </CardTitle>
                <Button variant="outline" size="sm" asChild>
                  <Link to="/projects">
                    查看全部
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {recentProjects.map((project) => (
                    <div
                      key={project.id}
                      className="group border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-all"
                    >
                      <div className="aspect-video bg-gray-100 relative overflow-hidden">
                        <img
                          src={project.thumbnail}
                          alt={project.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center">
                          <Eye className="h-6 w-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <div className="absolute top-2 left-2">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                            {getStatusText(project.status)}
                          </span>
                        </div>
                      </div>
                      <div className="p-4">
                        <div className="flex items-center mb-2">
                          {getTypeIcon(project.type)}
                          <h3 className="font-medium text-gray-900 ml-2">
                            {project.title}
                          </h3>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">
                          {project.createdAt}
                        </p>
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <div className="flex items-center space-x-4">
                            <div className="flex items-center">
                              <Eye className="h-4 w-4 mr-1" />
                              {project.views}
                            </div>
                            <div className="flex items-center">
                              <Heart className="h-4 w-4 mr-1" />
                              {project.likes}
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <button className="p-1 hover:bg-gray-100 rounded">
                              <Download className="h-4 w-4" />
                            </button>
                            <button className="p-1 hover:bg-gray-100 rounded">
                              <Share2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;