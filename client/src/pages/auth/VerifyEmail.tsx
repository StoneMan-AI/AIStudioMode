import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import api from '../../lib/api';
import { toast } from 'react-hot-toast';

export const VerifyEmail: React.FC = () => {
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<'pending' | 'success' | 'error'>('pending');
  const [countdown, setCountdown] = useState(0);

  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const email = location.state?.email || '';
  const token = searchParams.get('token');

  useEffect(() => {
    if (token) {
      verifyEmailToken(token);
    }
  }, [token]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const verifyEmailToken = async (verificationToken: string) => {
    setIsVerifying(true);
    try {
      await api.verifyEmail(verificationToken);
      setVerificationStatus('success');
      toast.success('邮箱验证成功！');
      
      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/auth/login', { 
          state: { message: '邮箱验证成功，请登录您的账户' }
        });
      }, 3000);
    } catch (error) {
      setVerificationStatus('error');
      toast.error('邮箱验证失败，请重试');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendVerification = async () => {
    if (countdown > 0) return;

    setIsResending(true);
    try {
      await api.resendVerification();
      toast.success('验证邮件已重新发送');
      setCountdown(60); // 60 seconds countdown
    } catch (error) {
      toast.error('发送失败，请稍后重试');
    } finally {
      setIsResending(false);
    }
  };

  const renderContent = () => {
    if (token && isVerifying) {
      return (
        <div className="text-center space-y-4">
          <LoadingSpinner size="lg" />
          <h2 className="text-xl font-semibold text-gray-900">
            正在验证您的邮箱...
          </h2>
          <p className="text-gray-600">
            请稍候，我们正在验证您的邮箱地址
          </p>
        </div>
      );
    }

    if (verificationStatus === 'success') {
      return (
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <CheckCircle className="h-16 w-16 text-green-500" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900">
            邮箱验证成功！
          </h2>
          <p className="text-gray-600">
            您的邮箱已成功验证，即将跳转到登录页面...
          </p>
          <Button
            variant="primary"
            onClick={() => navigate('/auth/login')}
            className="mt-4"
          >
            立即登录
          </Button>
        </div>
      );
    }

    if (verificationStatus === 'error') {
      return (
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <AlertCircle className="h-16 w-16 text-red-500" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900">
            验证失败
          </h2>
          <p className="text-gray-600">
            验证链接可能已过期或无效，请重新发送验证邮件
          </p>
          <div className="space-y-2">
            <Button
              variant="primary"
              onClick={handleResendVerification}
              disabled={isResending || countdown > 0}
              className="w-full"
            >
              {isResending ? (
                <LoadingSpinner size="sm" />
              ) : countdown > 0 ? (
                `重新发送 (${countdown}s)`
              ) : (
                <>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  重新发送验证邮件
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/auth/login')}
              className="w-full"
            >
              返回登录
            </Button>
          </div>
        </div>
      );
    }

    // Default pending state
    return (
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <Mail className="h-16 w-16 text-blue-500" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900">
          验证您的邮箱
        </h2>
        <div className="space-y-2">
          <p className="text-gray-600">
            我们已向以下邮箱发送了验证链接：
          </p>
          <p className="font-medium text-gray-900">
            {email}
          </p>
          <p className="text-gray-600 text-sm">
            请检查您的邮箱（包括垃圾邮件文件夹）并点击验证链接
          </p>
        </div>

        <div className="space-y-3 pt-4">
          <Button
            variant="primary"
            onClick={handleResendVerification}
            disabled={isResending || countdown > 0}
            className="w-full"
          >
            {isResending ? (
              <LoadingSpinner size="sm" />
            ) : countdown > 0 ? (
              `重新发送 (${countdown}s)`
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                重新发送验证邮件
              </>
            )}
          </Button>

          <div className="text-sm text-gray-500 space-y-1">
            <p>没有收到邮件？</p>
            <ul className="text-left space-y-1">
              <li>• 检查垃圾邮件文件夹</li>
              <li>• 确认邮箱地址是否正确</li>
              <li>• 等待几分钟后重试</li>
            </ul>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-xl border-0">
          <CardHeader className="space-y-1 pb-6">
            <CardTitle className="text-2xl font-semibold text-center">
              邮箱验证
            </CardTitle>
          </CardHeader>
          
          <CardContent>
            {renderContent()}
          </CardContent>
        </Card>

        <div className="mt-8 text-center">
          <Link
            to="/auth/login"
            className="text-sm text-blue-600 hover:text-blue-500 transition-colors"
          >
            返回登录页面
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;