'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Eye, 
  MessageSquare, 
  Users, 
  BookOpen,
  Video,
  ThumbsUp,
  ThumbsDown,
  Clock,
  Search,
  Filter,
  Download,
  Calendar
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

interface AnalyticsData {
  totalViews: number;
  totalUsers: number;
  totalSearches: number;
  avgResponseTime: number;
  satisfactionRate: number;
  topCategories: Array<{
    name: string;
    views: number;
    change: number;
  }>;
  popularContent: Array<{
    title: string;
    type: 'faq' | 'article' | 'tutorial';
    views: number;
    helpful: number;
  }>;
  recentActivity: Array<{
    action: string;
    user: string;
    timestamp: string;
    details: string;
  }>;
}

export default function HelpCenterAnalytics() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [timeRange, setTimeRange] = useState('7d');
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAnalyticsData();
    }
  }, [user, timeRange]);

  const fetchAnalyticsData = async () => {
    try {
      setIsLoading(true);
      
      // Mock analytics data
      const mockData: AnalyticsData = {
        totalViews: 12543,
        totalUsers: 3247,
        totalSearches: 892,
        avgResponseTime: 2.4,
        satisfactionRate: 87.3,
        topCategories: [
          { name: 'Getting Started', views: 3421, change: 12.5 },
          { name: 'Listing', views: 2890, change: -5.2 },
          { name: 'Account', views: 2156, change: 8.7 },
          { name: 'Payments', views: 1876, change: 15.3 },
          { name: 'Safety', views: 1234, change: -2.1 }
        ],
        popularContent: [
          { title: 'How do I list a property?', type: 'faq', views: 892, helpful: 89 },
          { title: 'Getting Started Guide', type: 'article', views: 756, helpful: 92 },
          { title: 'Agent Dashboard Tutorial', type: 'tutorial', views: 623, helpful: 87 },
          { title: 'What are the requirements to become an agent?', type: 'faq', views: 545, helpful: 76 },
          { title: 'Property Photography Tips', type: 'article', views: 432, helpful: 94 }
        ],
        recentActivity: [
          { action: 'FAQ Viewed', user: 'John Doe', timestamp: '2 hours ago', details: 'How do I list a property?' },
          { action: 'Article Read', user: 'Jane Smith', timestamp: '3 hours ago', details: 'Getting Started Guide' },
          { action: 'Search', user: 'Mike Johnson', timestamp: '4 hours ago', details: 'property listing requirements' },
          { action: 'Contact Form', user: 'Sarah Wilson', timestamp: '5 hours ago', details: 'Support request submitted' },
          { action: 'Tutorial Watched', user: 'Tom Brown', timestamp: '6 hours ago', details: 'Agent Dashboard Tutorial' }
        ]
      };

      setAnalyticsData(mockData);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch analytics data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportData = () => {
    toast({
      title: "Export Started",
      description: "Analytics data is being exported to CSV",
    });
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
          <p>Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!analyticsData) return null;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
                <BarChart3 className="h-8 w-8" />
                Help Center Analytics
              </h1>
              <p className="text-muted-foreground">
                Monitor help center performance and user engagement
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="24h">Last 24 hours</SelectItem>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="90d">Last 90 days</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={handleExportData}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Views</CardTitle>
                <Eye className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analyticsData.totalViews.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                  +12.5% from last period
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analyticsData.totalUsers.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                  +8.2% from last period
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Satisfaction Rate</CardTitle>
                <ThumbsUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analyticsData.satisfactionRate}%</div>
                <p className="text-xs text-muted-foreground flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                  +3.1% from last period
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analyticsData.avgResponseTime}h</div>
                <p className="text-xs text-muted-foreground flex items-center">
                  <TrendingDown className="h-3 w-3 mr-1 text-green-500" />
                  -0.5h from last period
                </p>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="content">Content Performance</TabsTrigger>
              <TabsTrigger value="activity">Recent Activity</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Categories */}
                <Card>
                  <CardHeader>
                    <CardTitle>Top Categories</CardTitle>
                    <CardDescription>Most viewed help categories</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analyticsData.topCategories.map((category, index) => (
                        <div key={category.name} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-sm font-medium">
                              {index + 1}
                            </div>
                            <div>
                              <p className="font-medium">{category.name}</p>
                              <p className="text-sm text-muted-foreground">{category.views.toLocaleString()} views</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            {category.change > 0 ? (
                              <TrendingUp className="h-4 w-4 text-green-500" />
                            ) : (
                              <TrendingDown className="h-4 w-4 text-red-500" />
                            )}
                            <span className={`text-sm font-medium ${
                              category.change > 0 ? 'text-green-500' : 'text-red-500'
                            }`}>
                              {Math.abs(category.change)}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Search Analytics */}
                <Card>
                  <CardHeader>
                    <CardTitle>Search Analytics</CardTitle>
                    <CardDescription>Common search terms and patterns</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Total Searches</span>
                        <span className="text-sm font-bold">{analyticsData.totalSearches}</span>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">"property listing"</span>
                          <span className="text-sm text-muted-foreground">234 searches</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">"how to become agent"</span>
                          <span className="text-sm text-muted-foreground">189 searches</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">"payment methods"</span>
                          <span className="text-sm text-muted-foreground">156 searches</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">"account verification"</span>
                          <span className="text-sm text-muted-foreground">134 searches</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">"safety guidelines"</span>
                          <span className="text-sm text-muted-foreground">98 searches</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="content" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Popular Content</CardTitle>
                  <CardDescription>Most viewed and helpful content</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analyticsData.popularContent.map((content, index) => (
                      <div key={content.title} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-sm font-medium">
                            {index + 1}
                          </div>
                          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                            {content.type === 'faq' && <MessageSquare className="h-5 w-5 text-primary" />}
                            {content.type === 'article' && <BookOpen className="h-5 w-5 text-primary" />}
                            {content.type === 'tutorial' && <Video className="h-5 w-5 text-primary" />}
                          </div>
                          <div>
                            <p className="font-medium">{content.title}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                {content.type}
                              </Badge>
                              <span className="text-xs text-muted-foreground">{content.views} views</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            <ThumbsUp className="h-4 w-4 text-green-500" />
                            <span className="text-sm font-medium">{content.helpful}%</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="activity" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Latest user interactions with help center</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analyticsData.recentActivity.map((activity, index) => (
                      <div key={index} className="flex items-start gap-4 p-4 border rounded-lg">
                        <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                          {activity.action === 'FAQ Viewed' && <MessageSquare className="h-4 w-4 text-primary" />}
                          {activity.action === 'Article Read' && <BookOpen className="h-4 w-4 text-primary" />}
                          {activity.action === 'Search' && <Search className="h-4 w-4 text-primary" />}
                          {activity.action === 'Contact Form' && <MessageSquare className="h-4 w-4 text-primary" />}
                          {activity.action === 'Tutorial Watched' && <Video className="h-4 w-4 text-primary" />}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{activity.action}</span>
                            <span className="text-sm text-muted-foreground">by {activity.user}</span>
                            <span className="text-xs text-muted-foreground">{activity.timestamp}</span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{activity.details}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}