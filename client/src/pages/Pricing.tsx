import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Check, 
  X, 
  Star, 
  Zap, 
  Crown, 
  ArrowRight,
  HelpCircle
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { cn } from '../lib/utils';

const plans = [
  {
    name: '免费版',
    price: 0,
    period: '永久免费',
    description: '适合个人用户体验AI功能',
    icon: <Star className="h-6 w-6" />,
    color: 'from-gray-500 to-gray-600',
    popular: false,
    features: [
      { name: '每月10次AI生成', included: true },
      { name: '基础图像分辨率 (512x512)', included: true },
      { name: '标准处理速度', included: true },
      { name: '基础风格包', included: true },
      { name: '社区支持', included: true },
      { name: '高分辨率输出', included: false },
      { name: '批量处理', included: false },
      { name: '优先处理', included: false },
      { name: 'API访问', included: false },
      { name: '商业使用', included: false }
    ]
  },
  {
    name: '专业版',
    price: 29,
    period: '每月',
    description: '适合创作者和小团队',
    icon: <Zap className="h-6 w-6" />,
    color: 'from-blue-500 to-blue-600',
    popular: true,
    features: [
      { name: '每月500次AI生成', included: true },
      { name: '高分辨率输出 (1024x1024)', included: true },
      { name: '优先处理速度', included: true },
      { name: '全部风格包', included: true },
      { name: '邮件支持', included: true },
      { name: '批量处理 (最多10张)', included: true },
      { name: '视频生成 (30秒)', included: true },
      { name: '虚拟试衣功能', included: true },
      { name: '基础API访问', included: true },
      { name: '商业使用许可', included: true }
    ]
  },
  {
    name: '企业版',
    price: 99,
    period: '每月',
    description: '适合企业和专业团队',
    icon: <Crown className="h-6 w-6" />,
    color: 'from-purple-500 to-purple-600',
    popular: false,
    features: [
      { name: '无限AI生成', included: true },
      { name: '4K超高分辨率输出', included: true },
      { name: '最高优先级处理', included: true },
      { name: '定制风格包', included: true },
      { name: '专属客服支持', included: true },
      { name: '无限批量处理', included: true },
      { name: '长视频生成 (5分钟)', included: true },
      { name: '高级AI功能', included: true },
      { name: '完整API访问', included: true },
      { name: '白标解决方案', included: true }
    ]
  }
];

const faqs = [
  {
    question: '可以随时取消订阅吗？',
    answer: '是的，您可以随时取消订阅。取消后，您仍可以使用剩余的订阅期限，到期后将自动降级为免费版。'
  },
  {
    question: '生成的内容版权归谁所有？',
    answer: '您拥有使用我们服务生成的所有内容的完整版权。专业版和企业版用户还可以获得商业使用许可。'
  },
  {
    question: '支持哪些支付方式？',
    answer: '我们支持信用卡、借记卡、PayPal等多种支付方式。企业用户还可以选择发票付款。'
  },
  {
    question: '有免费试用期吗？',
    answer: '新用户注册即可获得免费版账户。专业版和企业版用户可以享受7天免费试用期。'
  },
  {
    question: '如何升级或降级套餐？',
    answer: '您可以在账户设置中随时升级或降级套餐。升级立即生效，降级在下个计费周期生效。'
  },
  {
    question: '企业版有什么特殊服务？',
    answer: '企业版用户享有专属客服、定制开发、私有部署、SLA保障等高级服务。'
  }
];

export const Pricing: React.FC = () => {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const getPrice = (basePrice: number) => {
    if (basePrice === 0) return 0;
    return billingPeriod === 'yearly' ? Math.floor(basePrice * 0.8) : basePrice;
  };

  const getSavings = (basePrice: number) => {
    if (basePrice === 0) return 0;
    return Math.floor(basePrice * 0.2 * 12);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 via-white to-purple-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              选择适合您的 <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">定价方案</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              从免费体验到企业级解决方案，我们为每个用户提供合适的AI服务方案
            </p>

            {/* Billing Toggle */}
            <div className="flex items-center justify-center mb-12">
              <div className="bg-gray-100 p-1 rounded-lg flex">
                <button
                  onClick={() => setBillingPeriod('monthly')}
                  className={cn(
                    'px-4 py-2 rounded-md text-sm font-medium transition-all',
                    billingPeriod === 'monthly'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  )}
                >
                  按月付费
                </button>
                <button
                  onClick={() => setBillingPeriod('yearly')}
                  className={cn(
                    'px-4 py-2 rounded-md text-sm font-medium transition-all relative',
                    billingPeriod === 'yearly'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  )}
                >
                  按年付费
                  <span className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                    省20%
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="py-20 -mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {plans.map((plan, index) => (
              <Card 
                key={index} 
                className={cn(
                  "relative overflow-hidden transition-all duration-300 hover:shadow-xl",
                  plan.popular 
                    ? "ring-2 ring-blue-500 shadow-xl scale-105" 
                    : "hover:shadow-lg"
                )}
              >
                {plan.popular && (
                  <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-center py-2 text-sm font-medium">
                    最受欢迎
                  </div>
                )}
                
                <CardHeader className={cn("text-center", plan.popular ? "pt-12" : "pt-6")}>
                  <div className={cn(
                    "w-12 h-12 rounded-full bg-gradient-to-r flex items-center justify-center text-white mx-auto mb-4",
                    plan.color
                  )}>
                    {plan.icon}
                  </div>
                  <CardTitle className="text-2xl font-bold text-gray-900">
                    {plan.name}
                  </CardTitle>
                  <div className="mt-4">
                    <div className="flex items-baseline justify-center">
                      <span className="text-4xl font-bold text-gray-900">
                        ¥{getPrice(plan.price)}
                      </span>
                      {plan.price > 0 && (
                        <span className="text-gray-600 ml-1">
                          /{billingPeriod === 'monthly' ? '月' : '年'}
                        </span>
                      )}
                    </div>
                    {billingPeriod === 'yearly' && plan.price > 0 && (
                      <div className="text-sm text-green-600 mt-1">
                        每年节省 ¥{getSavings(plan.price)}
                      </div>
                    )}
                    <p className="text-gray-600 mt-2">{plan.description}</p>
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                  <ul className="space-y-3">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center">
                        {feature.included ? (
                          <Check className="h-4 w-4 text-green-500 mr-3 flex-shrink-0" />
                        ) : (
                          <X className="h-4 w-4 text-gray-300 mr-3 flex-shrink-0" />
                        )}
                        <span className={cn(
                          "text-sm",
                          feature.included ? "text-gray-900" : "text-gray-400"
                        )}>
                          {feature.name}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    variant={plan.popular ? "primary" : "outline"}
                    size="lg"
                    className="w-full"
                    asChild
                  >
                    <Link to={plan.price === 0 ? "/auth/register" : "/auth/register"}>
                      {plan.price === 0 ? "免费开始" : "选择此方案"}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Comparison */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              详细功能对比
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              了解不同方案的具体功能差异，选择最适合您的方案
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">功能</th>
                    <th className="px-6 py-4 text-center text-sm font-medium text-gray-900">免费版</th>
                    <th className="px-6 py-4 text-center text-sm font-medium text-gray-900">专业版</th>
                    <th className="px-6 py-4 text-center text-sm font-medium text-gray-900">企业版</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {plans[0].features.map((feature, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">{feature.name}</td>
                      {plans.map((plan, planIndex) => (
                        <td key={planIndex} className="px-6 py-4 text-center">
                          {plan.features[index].included ? (
                            <Check className="h-5 w-5 text-green-500 mx-auto" />
                          ) : (
                            <X className="h-5 w-5 text-gray-300 mx-auto" />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              常见问题
            </h2>
            <p className="text-lg text-gray-600">
              关于定价和服务的常见问题解答
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <Card key={index} className="overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <span className="font-medium text-gray-900">{faq.question}</span>
                  <HelpCircle className={cn(
                    "h-5 w-5 text-gray-400 transition-transform",
                    openFaq === index ? "rotate-180" : ""
                  )} />
                </button>
                {openFaq === index && (
                  <div className="px-6 pb-4">
                    <p className="text-gray-600">{faq.answer}</p>
                  </div>
                )}
              </Card>
            ))}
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
            选择适合您的方案，立即体验强大的AI功能
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="secondary" size="lg" asChild>
              <Link to="/auth/register">
                免费注册
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" className="text-white border-white hover:bg-white hover:text-blue-600" asChild>
              <Link to="/contact">
                联系销售
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Pricing;