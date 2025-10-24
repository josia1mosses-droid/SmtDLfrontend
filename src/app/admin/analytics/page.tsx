'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BarChart3,
  TrendingUp,
  Users,
  Home,
  Eye,
  DollarSign,
  Calendar,
  Download,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  PieChart,
  LineChart
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import {
  LineChart as ReLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart as ReBarChart,
  Bar,
  PieChart as RePieChart,
  Pie,
  Cell
} from 'recharts';

interface AnalyticsData {
  overview: {
    totalUsers: number;
    totalProperties: number;
    totalViews: number;
    totalRevenue: number;
    userGrowth: number;
    propertyGrowth: number;
    viewGrowth: number;
    revenueGrowth: number;
  };
  userGrowth: Array<{ month: string; users: number; agents: number }>;
  propertyStats: Array<{ type: string; count: number; percentage: number }>;
  revenueData: Array<{ month: string; revenue: number; listings: number }>;
  topLocations: Array<{ city: string; properties: number; views: number }>;
  userActivity: Array<{ day: string; activeUsers: number; newUsers: number }>;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function AdminAnalytics() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [timeRange, setTimeRange] = useState('30d');

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAnalytics();
    }
  }, [user, timeRange]);

  const fetchAnalytics = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      // Mock analytics data
      const mockAnalytics: AnalyticsData = {
        overview: {
          totalUsers: 3247,
          totalProperties: 1843,
          totalViews: 45678,
          totalRevenue: 234567,
          userGrowth: 12.5,
          propertyGrowth: 8.3,
          viewGrowth: 23.7,
          revenueGrowth: 34.2
        },
        userGrowth: [
          { month: 'Jan', users: 2800, agents: 120 },
          { month: 'Feb', users: 2950, agents: 128 },
          { month: 'Mar', users: 3100, agents: 135 },
          { month: 'Apr', users: 3180, agents: 142 },
          { month: 'May', users: 3247, agents: 156 }
        ],
        propertyStats: [
          { type: 'Apartment', count: 743, percentage: 40.3 },
          { type: 'House', count: 521, percentage: 28.3 },
          { type: 'Villa', count: 234, percentage: 12.7 },
          { type: 'Land', count: 189, percentage: 10.3 },
          { type: 'Commercial', count: 156, percentage: 8.4 }
        ],
        revenueData: [
          { month: 'Jan', revenue: 180000, listings: 145 },
          { month: 'Feb', revenue: 195000, listings: 158 },
          { month: 'Mar', revenue: 210000, listings: 172 },
          { month: 'Apr', revenue: 225000, listings: 189 },
          { month: 'May', revenue: 234567, listings: 201 }
        ],
        topLocations: [
          { city: 'Dar es Salaam', properties: 892, views: 23456 },
          { city: 'Arusha', properties: 345, views: 8976 },
          { city: 'Mwanza', properties: 234, views: 5678 },
          { city: 'Dodoma', properties: 189, views: 4321 },
          { city: 'Zanzibar', properties: 183, views: 3247 }
        ],
        userActivity: [
          { day: 'Mon', activeUsers: 1234, newUsers: 45 },
          { day: 'Tue', activeUsers: 1456, newUsers: 52 },
          { day: 'Wed', activeUsers: 1678, newUsers: 61 },
          { day: 'Thu', activeUsers: 1534, newUsers: 48 },
          { day: 'Fri', activeUsers: 1890, newUsers: 73 },
          { day: 'Sat', activeUsers: 1234, newUsers: 34 },
          { day: 'Sun', activeUsers: 987, newUsers: 28 }
        ]
      };

      setAnalytics(mockAnalytics);

      if (isRefresh) {
        toast({
          title: "Success",
          description: "Analytics data refreshed successfully!",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch analytics data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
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
          <p>Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!analytics) return null;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Analytics Dashboard</h1>
              <p className="text-muted-foreground">
                Comprehensive insights into platform performance and user behavior
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <select 
                  value={timeRange} 
                  onChange={(e) => setTimeRange(e.target.value)}
                  className="border rounded px-3 py-1 text-sm"
                >
                  <option value="7d">Last 7 days</option>
                  <option value="30d">Last 30 days</option>
                  <option value="90d">Last 90 days</option>
                  <option value="1y">Last year</option>
                </select>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => fetchAnalytics(true)}
                disabled={isRefreshing}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                {isRefreshing ? 'Refreshing...' : 'Refresh'}
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>

          {/* Overview Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.overview.totalUsers.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground flex items-center">
                  <ArrowUpRight className="h-3 w-3 mr-1 text-green-500" />
                  +{analytics.overview.userGrowth}% from last month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Properties</CardTitle>
                <Home className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.overview.totalProperties.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground flex items-center">
                  <ArrowUpRight className="h-3 w-3 mr-1 text-green-500" />
                  +{analytics.overview.propertyGrowth}% from last month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Views</CardTitle>
                <Eye className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.overview.totalViews.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground flex items-center">
                  <ArrowUpRight className="h-3 w-3 mr-1 text-green-500" />
                  +{analytics.overview.viewGrowth}% from last month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${analytics.overview.totalRevenue.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground flex items-center">
                  <ArrowUpRight className="h-3 w-3 mr-1 text-green-500" />
                  +{analytics.overview.revenueGrowth}% from last month
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="users">Users</TabsTrigger>
              <TabsTrigger value="properties">Properties</TabsTrigger>
              <TabsTrigger value="revenue">Revenue</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* User Growth Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Activity className="h-5 w-5" />
                      User Growth Trend
                    </CardTitle>
                    <CardDescription>
                      Monthly user and agent registration trends
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <ReLineChart data={analytics.userGrowth}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Line 
                          type="monotone" 
                          dataKey="users" 
                          stroke="#8884d8" 
                          strokeWidth={2}
                          name="Total Users"
                        />
                        <Line 
                          type="monotone" 
                          dataKey="agents" 
                          stroke="#82ca9d" 
                          strokeWidth={2}
                          name="Agents"
                        />
                      </ReLineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Property Types Distribution */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <PieChart className="h-5 w-5" />
                      Property Types Distribution
                    </CardTitle>
                    <CardDescription>
                      Breakdown of properties by type
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <RePieChart>
                        <Pie
                          data={analytics.propertyStats}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ type, percentage }) => `${type} ${percentage}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="count"
                        >
                          {analytics.propertyStats.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </RePieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              {/* User Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Weekly User Activity
                  </CardTitle>
                  <CardDescription>
                    Daily active users and new registrations
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <ReBarChart data={analytics.userActivity}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="activeUsers" fill="#8884d8" name="Active Users" />
                      <Bar dataKey="newUsers" fill="#82ca9d" name="New Users" />
                    </ReBarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="users" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>User Demographics</CardTitle>
                    <CardDescription>
                      User distribution by role and activity
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span>Property Seekers</span>
                        <Badge variant="secondary">2,456</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Agents</span>
                        <Badge variant="secondary">156</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Administrators</span>
                        <Badge variant="secondary">12</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Inactive Users</span>
                        <Badge variant="outline">623</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>User Engagement</CardTitle>
                    <CardDescription>
                      How users interact with the platform
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span>Daily Active Users</span>
                        <Badge variant="secondary">1,234</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Weekly Active Users</span>
                        <Badge variant="secondary">2,890</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Monthly Active Users</span>
                        <Badge variant="secondary">3,247</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Avg. Session Duration</span>
                        <Badge variant="secondary">12m 34s</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="properties" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Top Locations</CardTitle>
                  <CardDescription>
                    Most popular cities for property listings
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.topLocations.map((location, index) => (
                      <div key={location.city} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                            <span className="text-sm font-medium">{index + 1}</span>
                          </div>
                          <div>
                            <h4 className="font-medium">{location.city}</h4>
                            <p className="text-sm text-muted-foreground">{location.properties} properties</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{location.views.toLocaleString()} views</p>
                          <p className="text-sm text-muted-foreground">
                            {Math.round(location.views / location.properties)} avg/views
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="revenue" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <LineChart className="h-5 w-5" />
                    Revenue & Listings Trend
                  </CardTitle>
                  <CardDescription>
                    Monthly revenue and property listing performance
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <ReLineChart data={analytics.revenueData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip />
                      <Line 
                        yAxisId="left"
                        type="monotone" 
                        dataKey="revenue" 
                        stroke="#8884d8" 
                        strokeWidth={2}
                        name="Revenue ($)"
                      />
                      <Line 
                        yAxisId="right"
                        type="monotone" 
                        dataKey="listings" 
                        stroke="#82ca9d" 
                        strokeWidth={2}
                        name="Listings"
                      />
                    </ReLineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}