'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Home, 
  MessageSquare, 
  HelpCircle,
  BarChart3,
  Settings,
  TrendingUp,
  Eye,
  Calendar,
  DollarSign,
  FileText,
  AlertTriangle,
  CheckCircle,
  Clock,
  ArrowRight,
  Plus,
  Search,
  Filter
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

interface DashboardStats {
  totalUsers: number;
  totalProperties: number;
  totalAgents: number;
  pendingRequests: number;
  totalViews: number;
  revenue: number;
  activeListings: number;
  supportTickets: number;
}

interface RecentActivity {
  id: string;
  type: 'user' | 'property' | 'support' | 'system';
  title: string;
  description: string;
  timestamp: string;
  status: 'success' | 'warning' | 'info' | 'error';
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Fetch real analytics data
      const [analyticsResponse, ticketsResponse] = await Promise.all([
        fetch('/api/analytics/summary/'),
        fetch('/api/support/tickets/')
      ]);
      
      let analyticsData = null;
      let supportTicketsCount = 0;
      
      if (analyticsResponse.ok) {
        analyticsData = await analyticsResponse.json();
      }
      
      if (ticketsResponse.ok) {
        const ticketsData = await ticketsResponse.json();
        supportTicketsCount = ticketsData.results?.length || ticketsData.length || 0;
      }
      
      // Use real data with fallbacks
      const realStats: DashboardStats = {
        totalUsers: analyticsData?.totalUsers || 0,
        totalProperties: analyticsData?.totalProperties || 0,
        totalAgents: analyticsData?.totalAgents || 0,
        pendingRequests: 0, // This would need to be calculated from support tickets
        totalViews: 0, // This would need to be calculated from properties
        revenue: 0, // This would need to be calculated from payments
        activeListings: analyticsData?.totalProperties || 0,
        supportTickets: supportTicketsCount
      };

      const mockActivity: RecentActivity[] = [
        {
          id: '1',
          type: 'user',
          title: 'New Agent Registration',
          description: 'John Doe registered as a new agent',
          timestamp: '2 hours ago',
          status: 'success'
        },
        {
          id: '2',
          type: 'property',
          title: 'Property Listed',
          description: 'Luxury apartment in Dar es Salaam',
          timestamp: '3 hours ago',
          status: 'info'
        },
        {
          id: '3',
          type: 'support',
          title: 'Support Ticket Created',
          description: 'User having issues with property listing',
          timestamp: '4 hours ago',
          status: 'warning'
        },
        {
          id: '4',
          type: 'system',
          title: 'System Update',
          description: 'Help center analytics updated',
          timestamp: '5 hours ago',
          status: 'success'
        },
        {
          id: '5',
          type: 'user',
          title: 'User Account Verified',
          description: 'Sarah Wilson\'s account verified',
          timestamp: '6 hours ago',
          status: 'success'
        }
      ];

      setStats(realStats);
      setRecentActivity(mockActivity);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch dashboard data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user?.role === 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
          <p className="text-muted-foreground">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const adminSections = [
    {
      title: 'Analytics',
      description: 'View comprehensive platform analytics and reports',
      icon: BarChart3,
      href: '/admin/analytics',
      color: 'bg-indigo-500',
      stats: 'View Reports'
    },
    {
      title: 'User Management',
      description: 'Manage users, agents, and permissions',
      icon: Users,
      href: '/admin/users',
      color: 'bg-blue-500',
      stats: `${stats.totalUsers} users`
    },
    {
      title: 'Help Center',
      description: 'Manage FAQs, articles, and support requests',
      icon: HelpCircle,
      href: '/admin/help-center',
      color: 'bg-green-500',
      stats: `${stats.pendingRequests} pending`
    },
    {
      title: 'Properties',
      description: 'Manage property listings and approvals',
      icon: Home,
      href: '/admin/properties',
      color: 'bg-purple-500',
      stats: `${stats.activeListings} active`
    },
    {
      title: 'Reports',
      description: 'View analytics and system reports',
      icon: BarChart3,
      href: '/admin/reports',
      color: 'bg-orange-500',
      stats: `${stats.totalViews} views`
    },
    {
      title: 'Support Tickets',
      description: 'Handle customer support requests',
      icon: MessageSquare,
      href: '/admin/support',
      color: 'bg-red-500',
      stats: `${stats.supportTickets} tickets`
    },
    {
      title: 'Settings',
      description: 'Configure system settings and preferences',
      icon: Settings,
      href: '/admin/settings',
      color: 'bg-gray-500',
      stats: 'System'
    }
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'user': return Users;
      case 'property': return Home;
      case 'support': return MessageSquare;
      case 'system': return Settings;
      default: return FileText;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-600 bg-green-50';
      case 'warning': return 'text-yellow-600 bg-yellow-50';
      case 'error': return 'text-red-600 bg-red-50';
      default: return 'text-blue-600 bg-blue-50';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
              <p className="text-muted-foreground">
                Welcome back! Here's what's happening on SmartDalaliTZ today.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm">
                <Calendar className="h-4 w-4 mr-2" />
                Last 30 days
              </Button>
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
            </div>
          </div>

          {/* Key Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                  +12% from last month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Listings</CardTitle>
                <Home className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.activeListings.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                  +8% from last month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${stats.revenue.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                  +23% from last month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Support Tickets</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.supportTickets}</div>
                <p className="text-xs text-muted-foreground flex items-center">
                  <Clock className="h-3 w-3 mr-1 text-yellow-500" />
                  {stats.pendingRequests} pending
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Admin Sections */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Admin Sections</CardTitle>
                  <CardDescription>
                    Quick access to all admin management areas
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {adminSections.map((section) => {
                      const Icon = section.icon;
                      return (
                        <Link key={section.href} href={section.href}>
                          <Card className="hover:shadow-md transition-shadow cursor-pointer group">
                            <CardContent className="p-6">
                              <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 ${section.color} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform`}>
                                  <Icon className="h-6 w-6 text-white" />
                                </div>
                                <div className="flex-1">
                                  <h3 className="font-semibold group-hover:text-primary transition-colors">
                                    {section.title}
                                  </h3>
                                  <p className="text-sm text-muted-foreground mb-2">
                                    {section.description}
                                  </p>
                                  <div className="flex items-center justify-between">
                                    <Badge variant="secondary" className="text-xs">
                                      {section.stats}
                                    </Badge>
                                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </Link>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>
                    Latest system and user activities
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentActivity.map((activity) => {
                      const Icon = getActivityIcon(activity.type);
                      return (
                        <div key={activity.id} className="flex items-start gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${getStatusColor(activity.status)}`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-sm">{activity.title}</p>
                            <p className="text-xs text-muted-foreground">{activity.description}</p>
                            <p className="text-xs text-muted-foreground mt-1">{activity.timestamp}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-4 pt-4 border-t">
                    <Button variant="outline" size="sm" className="w-full">
                      View All Activity
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>
                    Common admin tasks
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Button variant="outline" size="sm" className="w-full justify-start">
                      <Plus className="h-4 w-4 mr-2" />
                      Add New User
                    </Button>
                    <Button variant="outline" size="sm" className="w-full justify-start">
                      <Home className="h-4 w-4 mr-2" />
                      Approve Property
                    </Button>
                    <Button variant="outline" size="sm" className="w-full justify-start">
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Respond to Ticket
                    </Button>
                    <Button variant="outline" size="sm" className="w-full justify-start">
                      <BarChart3 className="h-4 w-4 mr-2" />
                      Generate Report
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}