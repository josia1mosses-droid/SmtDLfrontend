'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { 
  Chrome, 
  Mail, 
  Shield, 
  Check, 
  AlertCircle, 
  User,
  Lock,
  Smartphone,
  Globe,
  ArrowRight,
  Star
} from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { toast } from 'sonner';

interface GoogleAuthButtonProps {
  mode?: 'signin' | 'signup' | 'link';
  onSuccess?: (user: any) => void;
  onError?: (error: any) => void;
  className?: string;
  showBenefits?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function GoogleAuthButton({
  mode = 'signin',
  onSuccess,
  onError,
  className = '',
  showBenefits = false,
  size = 'md'
}: GoogleAuthButtonProps) {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleAuth = async () => {
    setIsLoading(true);
    
    try {
      // Simulate Google OAuth flow
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock successful authentication
      const mockUser = {
        id: 'google_123456',
        email: 'user@gmail.com',
        name: 'John Doe',
        avatar: 'https://lh3.googleusercontent.com/a/default-user',
        verified: true,
        provider: 'google'
      };

      toast.success(`Successfully ${mode === 'signup' ? 'signed up' : 'signed in'} with Google!`);
      onSuccess?.(mockUser);
      
    } catch (error) {
      console.error('Google auth error:', error);
      toast.error('Failed to authenticate with Google. Please try again.');
      onError?.(error);
    } finally {
      setIsLoading(false);
    }
  };

  const getButtonText = () => {
    switch (mode) {
      case 'signup':
        return t('auth.signUpWithGoogle') || 'Sign up with Google';
      case 'link':
        return 'Link Google Account';
      default:
        return t('auth.googleSignIn') || 'Sign in with Google';
    }
  };

  const getBenefits = () => [
    {
      icon: <Shield className="h-4 w-4" />,
      title: 'Secure Authentication',
      description: 'Industry-leading security from Google'
    },
    {
      icon: <Smartphone className="h-4 w-4" />,
      title: 'One-Click Access',
      description: 'No passwords to remember'
    },
    {
      icon: <Globe className="h-4 w-4" />,
      title: 'Trusted Worldwide',
      description: 'Used by billions globally'
    },
    {
      icon: <Star className="h-4 w-4" />,
      title: 'Quick Setup',
      description: 'Get started in seconds'
    }
  ];

  const sizeClasses = {
    sm: 'h-9 px-3 text-sm',
    md: 'h-11 px-4',
    lg: 'h-12 px-6 text-lg'
  };

  if (showBenefits) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Chrome className="h-8 w-8 text-white" />
          </div>
          <CardTitle className="text-xl">
            {mode === 'signup' ? 'Create Account with Google' : 'Sign in with Google'}
          </CardTitle>
          <CardDescription>
            {mode === 'signup' 
              ? 'Join thousands of users who trust Google for secure authentication'
              : 'Access your account instantly with Google'
            }
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Benefits */}
          <div className="grid grid-cols-2 gap-4">
            {getBenefits().map((benefit, index) => (
              <div key={index} className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2 text-primary">
                  {benefit.icon}
                </div>
                <h4 className="font-medium text-sm mb-1">{benefit.title}</h4>
                <p className="text-xs text-muted-foreground">{benefit.description}</p>
              </div>
            ))}
          </div>

          <Separator />

          {/* Features */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-green-500" />
              <span className="text-sm">256-bit SSL encryption</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-green-500" />
              <span className="text-sm">Two-factor authentication</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-green-500" />
              <span className="text-sm">No password storage required</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-green-500" />
              <span className="text-sm">Instant account verification</span>
            </div>
          </div>

          {/* Google Sign In Button */}
          <Button
            onClick={handleGoogleAuth}
            disabled={isLoading}
            className={`w-full ${sizeClasses[size]} bg-white border-2 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400`}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
                Connecting...
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Chrome className="h-5 w-5" />
                <span>{getButtonText()}</span>
                <ArrowRight className="h-4 w-4 ml-auto" />
              </div>
            )}
          </Button>

          {/* Privacy Notice */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <Lock className="h-3 w-3" />
              <span>Your information is secure and never shared</span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Button
      onClick={handleGoogleAuth}
      disabled={isLoading}
      className={`w-full ${sizeClasses[size]} bg-white border-2 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 ${className}`}
    >
      {isLoading ? (
        <div className="flex items-center gap-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
          {mode === 'signup' ? 'Creating account...' : 'Signing in...'}
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <Chrome className="h-5 w-5" />
          <span>{getButtonText()}</span>
        </div>
      )}
    </Button>
  );
}

// Google Auth Provider Component for Login/Register Pages
export function GoogleAuthProvider({ 
  mode = 'signin',
  onSuccess 
}: { 
  mode?: 'signin' | 'signup';
  onSuccess?: (user: any) => void;
}) {
  const { t } = useTranslation();

  return (
    <div className="w-full">
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <Separator className="w-full" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">
            {t('auth.orContinueWith') || 'Or continue with'}
          </span>
        </div>
      </div>

      <div className="mt-4">
        <GoogleAuthButton
          mode={mode}
          onSuccess={onSuccess}
          showBenefits={false}
        />
      </div>

      {/* Trust Indicators */}
      <div className="mt-6 flex items-center justify-center gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <Shield className="h-3 w-3" />
          <span>Secured by Google</span>
        </div>
        <div className="flex items-center gap-1">
          <Check className="h-3 w-3" />
          <span>Instant verification</span>
        </div>
      </div>
    </div>
  );
}

// Google Account Status Component
export function GoogleAccountStatus({ 
  linkedAccount, 
  onLink, 
  onUnlink 
}: { 
  linkedAccount?: any;
  onLink?: () => void;
  onUnlink?: () => void;
}) {
  const { t } = useTranslation();

  if (linkedAccount) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-red-500 rounded-full flex items-center justify-center">
              <Chrome className="h-4 w-4 text-white" />
            </div>
            Google Account Linked
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <img 
              src={linkedAccount.avatar} 
              alt={linkedAccount.name}
              className="w-12 h-12 rounded-full"
            />
            <div>
              <p className="font-medium">{linkedAccount.name}</p>
              <p className="text-sm text-muted-foreground">{linkedAccount.email}</p>
              {linkedAccount.verified && (
                <Badge variant="secondary" className="mt-1">
                  <Check className="h-3 w-3 mr-1" />
                  Verified
                </Badge>
              )}
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1">
              <User className="h-4 w-4 mr-2" />
              Manage
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onUnlink}
              className="text-red-600 hover:text-red-700"
            >
              Unlink
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Chrome className="h-5 w-5" />
          Link Google Account
        </CardTitle>
        <CardDescription>
          Connect your Google account for faster and more secure authentication
        </CardDescription>
      </CardHeader>
      <CardContent>
        <GoogleAuthButton
          mode="link"
          onSuccess={onLink}
          showBenefits={true}
          size="sm"
        />
      </CardContent>
    </Card>
  );
}