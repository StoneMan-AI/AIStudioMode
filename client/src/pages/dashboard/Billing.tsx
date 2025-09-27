import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CreditCard,
  Download,
  Calendar,
  DollarSign,
  TrendingUp,
  Clock,
  Check,
  X,
  Plus,
  Edit,
  Trash2,
  Star,
  Zap,
  Crown,
  ArrowRight,
  FileText,
  AlertCircle
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { cn } from '../../lib/utils';

const currentPlan = {
  name: '专业版',
  price: 29,
  period: 'monthly',
  nextBilling: '2024-02-15',
  status: 'active'
};

const usageStats = [
  {
    title: 'AI生成次数',
    used: 89,
    total: 500,
    percentage: 17.8,
    icon: <Zap className="h-5 w-5" />
  },
  {
    title: '存储空间',
    used: 2.3,
    total: 10,
    unit: 'GB',
    percentage: 23,
    icon: <FileText className="h-5 w-5" />
  },
  {
    title: 'API调用',
    used: 1250,
    total: 5000,
    percentage: 25,
    icon: <TrendingUp className="h-5 w-5" />
  }
];

const billingHistory = [
  {
    id: 1,
    date: '2024-01-15',
    description: '专业版 - 月度订阅',
    amount: 29,
    status: 'paid',
    invoice: 'INV-2024-001'
  },
  {
    id: 2,
    date: '2023-12-15',
    description: '专业版 - 月度订阅',
    amount: 29,
    status: 'paid',
    invoice: 'INV-2023-012'
  },
  {
    id: 3,
    date: '2023-11-15',
    description: '专业版 - 月度订阅',
    amount: 29,
    status: 'paid',
    invoice: 'INV-2023-011'
  },
  {
    id: 4,
    date: '2023-10-15',
    description: '免费版升级到专业版',
    amount: 29,
    status: 'paid',
    invoice: 'INV-2023-010'
  }
];

const paymentMethods = [
  {
    id: 1,
    type: 'visa',
    last4: '4242',
    expiryMonth: 12,
    expiryYear: 2025,
    isDefault: true
  },
  {
    id: 2,
    type: 'mastercard',
    last4: '8888',
    expiryMonth: 8,
    expiryYear: 2026,
    isDefault: false
  }
];

const plans = [
  {
    name: '免费版',
    price: 0,
    period: '永久免费',
    features: ['每月10次AI生成', '基础分辨率', '社区支持'],
    current: false,
    color: 'from-gray-500 to-gray-600',
    icon: <Star className="h-5 w-5" />
  },
  {
    name: '专业版',
    price: 29,
    period: '每月',
    features: ['每月500次AI生成', '高分辨率输出', '优先支持', '批量处理'],
    current: true,
    color: 'from-blue-500 to-blue-600',
    icon: <Zap className="h-5 w-5" />
  },
  {
    name: '企业版',
    price: 99,
    period: '每月',
    features: ['无限AI生成', '4K输出', '专属支持', 'API访问'],
    current: false,
    color: 'from-purple-500 to-purple-600',
    icon: <Crown className="h-5 w-5" />
  }
];

export const Billing: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'usage' | 'history' | 'methods' | 'plans'>('overview');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'text-green-600 bg-green-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'failed':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'paid':
        return '已支付';
      case 'pending':
        return '待支付';
      case 'failed':
        return '支付失败';
      default:
        return '未知';
    }
  };

  const getCardIcon = (type: string) => {
    switch (type) {
      case 'visa':
        return '💳';
      case 'mastercard':
        return '💳';
      case 'amex':
        return '💳';
      default:
        return '💳';
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Current Plan */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <CreditCard className="h-5 w-5 mr-2" />
            当前套餐
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
            <div>
              <h3 className="text-xl font-semibold text-gray-900">{currentPlan.name}</h3>
              <p className="text-gray-600">¥{currentPlan.price}/{currentPlan.period === 'monthly' ? '月' : '年'}</p>
              <p className="text-sm text-gray-500 mt-1">
                下次续费：{new Date(currentPlan.nextBilling).toLocaleDateString('zh-CN')}
              </p>
            </div>
            <div className="text-right">
              <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 mb-2">
                <Check className="h-4 w-4 mr-1" />
                已激活
              </div>
              <div className="space-x-2">
                <Button variant="outline" size="sm" asChild>
                  <Link to="#" onClick={() => setActiveTab('plans')}>
                    更改套餐
                  </Link>
                </Button>
                <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                  取消订阅
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Usage Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="h-5 w-5 mr-2" />
            使用概览
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {usageStats.map((stat, index) => (
              <div key={index} className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    {stat.icon}
                    <span className="ml-2 text-sm font-medium text-gray-700">{stat.title}</span>
                  </div>
                  <span className="text-sm text-gray-600">
                    {stat.used}{stat.unit || ''} / {stat.total}{stat.unit || ''}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${stat.percentage}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500">{stat.percentage.toFixed(1)}% 已使用</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Transactions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center">
            <FileText className="h-5 w-5 mr-2" />
            最近交易
          </CardTitle>
          <Button variant="outline" size="sm" onClick={() => setActiveTab('history')}>
            查看全部
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {billingHistory.slice(0, 3).map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{transaction.description}</p>
                  <p className="text-sm text-gray-600">{new Date(transaction.date).toLocaleDateString('zh-CN')}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">¥{transaction.amount}</p>
                  <span className={cn(
                    'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium',
                    getStatusColor(transaction.status)
                  )}>
                    {getStatusText(transaction.status)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderUsage = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>详细使用情况</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {usageStats.map((stat, index) => (
              <div key={index} className="p-6 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    {stat.icon}
                    <h3 className="ml-2 text-lg font-medium text-gray-900">{stat.title}</h3>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900">
                      {stat.used}{stat.unit || ''}
                    </p>
                    <p className="text-sm text-gray-600">
                      / {stat.total}{stat.unit || ''}
                    </p>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                  <div 
                    className="bg-blue-600 h-3 rounded-full transition-all duration-300" 
                    style={{ width: `${stat.percentage}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>{stat.percentage.toFixed(1)}% 已使用</span>
                  <span>剩余 {stat.total - stat.used}{stat.unit || ''}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Usage Chart Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle>使用趋势</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-600">使用趋势图表</p>
              <p className="text-sm text-gray-500">显示最近30天的使用情况</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderHistory = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <FileText className="h-5 w-5 mr-2" />
          账单历史
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-medium text-gray-900">日期</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">描述</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">金额</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">状态</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">发票</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">操作</th>
              </tr>
            </thead>
            <tbody>
              {billingHistory.map((transaction) => (
                <tr key={transaction.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 text-gray-900">
                    {new Date(transaction.date).toLocaleDateString('zh-CN')}
                  </td>
                  <td className="py-3 px-4 text-gray-900">{transaction.description}</td>
                  <td className="py-3 px-4 text-gray-900 font-medium">¥{transaction.amount}</td>
                  <td className="py-3 px-4">
                    <span className={cn(
                      'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium',
                      getStatusColor(transaction.status)
                    )}>
                      {getStatusText(transaction.status)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-600">{transaction.invoice}</td>
                  <td className="py-3 px-4">
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-1" />
                      下载
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );

  const renderPaymentMethods = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center">
            <CreditCard className="h-5 w-5 mr-2" />
            付款方式
          </CardTitle>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            添加付款方式
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {paymentMethods.map((method) => (
              <div key={method.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center">
                  <div className="text-2xl mr-3">{getCardIcon(method.type)}</div>
                  <div>
                    <p className="font-medium text-gray-900">
                      **** **** **** {method.last4}
                    </p>
                    <p className="text-sm text-gray-600">
                      到期日期：{method.expiryMonth.toString().padStart(2, '0')}/{method.expiryYear}
                    </p>
                    {method.isDefault && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mt-1">
                        默认
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Billing Address */}
      <Card>
        <CardHeader>
          <CardTitle>账单地址</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-4 border border-gray-200 rounded-lg">
            <p className="font-medium text-gray-900">张三</p>
            <p className="text-gray-600">北京市朝阳区建国门外大街1号</p>
            <p className="text-gray-600">北京 100001</p>
            <p className="text-gray-600">中国</p>
            <Button variant="outline" size="sm" className="mt-3">
              <Edit className="h-4 w-4 mr-2" />
              编辑地址
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderPlans = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>选择套餐</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan, index) => (
              <div
                key={index}
                className={cn(
                  "relative p-6 border rounded-lg transition-all",
                  plan.current
                    ? "border-blue-500 bg-blue-50 ring-2 ring-blue-500"
                    : "border-gray-200 hover:border-gray-300 hover:shadow-md"
                )}
              >
                {plan.current && (
                  <div className="absolute top-0 left-0 right-0 bg-blue-500 text-white text-center py-1 text-sm font-medium rounded-t-lg">
                    当前套餐
                  </div>
                )}
                
                <div className={cn("text-center", plan.current ? "mt-6" : "")}>
                  <div className={cn(
                    "w-12 h-12 rounded-full bg-gradient-to-r flex items-center justify-center text-white mx-auto mb-4",
                    plan.color
                  )}>
                    {plan.icon}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                  <div className="mb-4">
                    <span className="text-3xl font-bold text-gray-900">¥{plan.price}</span>
                    {plan.price > 0 && <span className="text-gray-600 ml-1">/{plan.period}</span>}
                  </div>
                  <ul className="space-y-2 mb-6">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center text-sm text-gray-600">
                        <Check className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button
                    variant={plan.current ? "outline" : "primary"}
                    className="w-full"
                    disabled={plan.current}
                  >
                    {plan.current ? "当前套餐" : "选择此套餐"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Billing Cycle */}
      <Card>
        <CardHeader>
          <CardTitle>计费周期</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div>
              <h4 className="font-medium text-gray-900">年度计费</h4>
              <p className="text-sm text-gray-600">切换到年度计费可节省20%费用</p>
            </div>
            <Button variant="outline">
              切换到年度计费
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const tabs = [
    { id: 'overview', label: '概览', icon: <DollarSign className="h-4 w-4" /> },
    { id: 'usage', label: '使用情况', icon: <TrendingUp className="h-4 w-4" /> },
    { id: 'history', label: '账单历史', icon: <FileText className="h-4 w-4" /> },
    { id: 'methods', label: '付款方式', icon: <CreditCard className="h-4 w-4" /> },
    { id: 'plans', label: '套餐管理', icon: <Star className="h-4 w-4" /> }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">账单管理</h1>
          <p className="text-gray-600">管理您的订阅、付款方式和账单历史</p>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <nav className="flex space-x-8 border-b border-gray-200">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  'flex items-center py-2 px-1 border-b-2 font-medium text-sm transition-colors',
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                )}
              >
                {tab.icon}
                <span className="ml-2">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'usage' && renderUsage()}
          {activeTab === 'history' && renderHistory()}
          {activeTab === 'methods' && renderPaymentMethods()}
          {activeTab === 'plans' && renderPlans()}
        </div>
      </div>
    </div>
  );
};

export default Billing;