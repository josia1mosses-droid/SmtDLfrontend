'use client';

import dynamic from 'next/dynamic';
import { Suspense, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Building2, 
  Users, 
  CreditCard, 
  MessageSquare,
  Settings as SettingsIcon,
  BarChart3,
  Menu
} from 'lucide-react';

// Dynamically import components for code splitting
const AnalyticsDashboard = dynamic(() => import('./AnalyticsDashboard').then(mod => mod.AnalyticsDashboard), {
  loading: () => (
    <div className="flex items-center justify-center h-96">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  ),
  ssr: false
});

const PaymentManagement = dynamic(() => import('./PaymentManagement').then(mod => mod.PaymentManagement), {
  ssr: false
});

const SupportTicketsManagement = dynamic(() => import('./SupportTicketsManagement').then(mod => mod.SupportTicketsManagement), {
  ssr: false
});

const SystemSettings = dynamic(() => import('./SystemSettings').then(mod => mod.SystemSettings), {
  ssr: false
});

const LoadingCard = () => (
  <Card>
    <CardHeader>
      <div className="h-5 w-32 bg-muted animate-pulse rounded" />
    </CardHeader>
    <CardContent>
      <div className="space-y-2">
        <div className="h-4 w-full bg-muted animate-pulse rounded" />
        <div className="h-4 w-3/4 bg-muted animate-pulse rounded" />
      </div>
    </CardContent>
  </Card>
);

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('analytics');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigationItems = [
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'support', label: 'Support', icon: MessageSquare },
    { id: 'settings', label: 'Settings', icon: SettingsIcon }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Navigation */}
      <div className="lg:hidden flex items-center justify-between p-4 border-b">
        <h1 className="text-xl font-bold">Admin Dashboard</h1>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          <Menu className="h-6 w-6" />
        </Button>
      </div>

      <div className="flex flex-col lg:flex-row min-h-screen">
        {/* Sidebar Navigation */}
        <div
          className={`
            lg:w-64 bg-card border-r
            ${isMobileMenuOpen ? 'block' : 'hidden'}
            lg:block fixed lg:sticky top-0 h-screen z-20
          `}
        >
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-6 hidden lg:block">
              Admin Dashboard
            </h2>
            <nav className="space-y-2">
              {navigationItems.map(item => (
                <Button
                  key={item.id}
                  variant={activeTab === item.id ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                >
                  <item.icon className="h-5 w-5 mr-3" />
                  {item.label}
                </Button>
              ))}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-4 lg:p-6 lg:ml-64">
          <Suspense fallback={<LoadingCard />}>
            {activeTab === 'analytics' && <AnalyticsDashboard />}
            {activeTab === 'payments' && <PaymentManagement />}
            {activeTab === 'support' && <SupportTicketsManagement />}
            {activeTab === 'settings' && <SystemSettings />}
          </Suspense>
        </div>
      </div>
    </div>
  );
}