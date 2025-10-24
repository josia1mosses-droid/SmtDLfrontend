'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Users, 
  Building2, 
  TrendingUp, 
  DollarSign,
  Eye,
  MessageSquare,
  Calendar,
  BarChart3,
  Activity,
  Globe
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function AnalyticsPage() {
  const { user } = useAuth();

  // Mock analytics data
  const platformStats = {
    totalUsers: 1247,
    totalProperties: 486,
    totalAgents: 89,
    totalViews: 45680,
    monthlyRevenue: 15600000,
    activeListings: 312
  };

  const userGrowth = [
    { month: 'Jan', users: 850, properties: 320, agents: 45 },
    { month: 'Feb', users: 920, properties: 350, agents: 52 },
    { month: 'Mar', users: 980, properties: 380, agents: 58 },
    { month: 'Apr', users: 1050, properties: 410, agents: 65 },
    { month: 'May', users: 1150, properties: 445, agents: 78 },
    { month: 'Jun', users: 1247, properties: 486, agents: 89 }
  ];

  const topAgents = [
    { name: 'Jane Agent', properties: 12, views: 2450, rating: 4.8, revenue: 8500000 },
    { name: 'Mary Agent', properties: 8, views: 1890, rating: 4.6, revenue: 6200000 },
    { name: 'John Agent', properties: 6, views: 1560, rating: 4.5, revenue: 4800000 },
    { name: 'Sarah Agent', properties: 5, views: 1230, rating: 4.7, revenue: 3900000 }
  ];

  const propertyTypes = [
    { type: 'Apartments', count: 234, percentage: 48 },
    { type: 'Houses', count: 156, percentage: 32 },
    { type: 'Land', count: 68, percentage: 14 },
    { type: 'Commercial', count: 28, percentage: 6 }
  ];

  const cityDistribution = [
    { city: 'Dar es Salaam', properties: 234, percentage: 48 },
    { city: 'Arusha', properties: 89, percentage: 18 },
    { city: 'Mwanza', properties: 67, percentage: 14 },
    { city: 'Dodoma', properties: 45, percentage: 9 },
    { city: 'Zanzibar', properties: 34, percentage: 7 },
    { city: 'Others', properties: 17, percentage: 4 }
  ];

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle className="text-center">Access Denied</CardTitle>
            <CardDescription className="text-center">
              This page is only available to administrators.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Link href="/">
              <button className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 py-2">
                Go Home
              </button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Platform Analytics</h1>
          <p className="text-muted-foreground">
            Comprehensive overview of SmartDalaliTZ platform performance
          </p>
        </div>

        {/* Platform Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{platformStats.totalUsers.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                +15% from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Properties</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{platformStats.totalProperties}</div>
              <p className="text-xs text-muted-foreground">
                {platformStats.activeListings} active listings
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Views</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{platformStats.totalViews.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                +22% from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">TSh {(platformStats.monthlyRevenue / 1000000).toFixed(1)}M</div>
              <p className="text-xs text-muted-foreground">
                +18% from last month
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Analytics Tabs */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="agents">Top Agents</TabsTrigger>
            <TabsTrigger value="properties">Properties</TabsTrigger>
            <TabsTrigger value="users">User Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Growth Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Platform Growth
                  </CardTitle>
                  <CardDescription>
                    User, property, and agent growth over the last 6 months
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-sm font-medium mb-3">Users</h4>
                      {userGrowth.map((data) => (
                        <div key={data.month} className="space-y-2 mb-3">
                          <div className="flex justify-between text-sm">
                            <span>{data.month}</span>
                            <span>{data.users} users</span>
                          </div>
                          <Progress value={(data.users / 1247) * 100} className="h-2" />
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Platform Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Platform Activity
                  </CardTitle>
                  <CardDescription>
                    Real-time platform metrics
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-sm">Active Users</span>
                      </div>
                      <span className="font-semibold">247</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span className="text-sm">New Properties Today</span>
                      </div>
                      <span className="font-semibold">12</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                        <span className="text-sm">Pending Inquiries</span>
                      </div>
                      <span className="font-semibold">34</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                        <span className="text-sm">New Agents This Week</span>
                      </div>
                      <span className="font-semibold">5</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="agents" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Agents</CardTitle>
                <CardDescription>
                  Agents ranked by performance metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topAgents.map((agent, index) => (
                    <div key={agent.name} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="font-semibold">{index + 1}</span>
                        </div>
                        <div>
                          <p className="font-medium">{agent.name}</p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>{agent.properties} properties</span>
                            <span>•</span>
                            <span>{agent.views.toLocaleString()} views</span>
                            <span>•</span>
                            <div className="flex items-center gap-1">
                              <span>{agent.rating}</span>
                              <span>⭐</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">TSh {(agent.revenue / 1000000).toFixed(1)}M</p>
                        <p className="text-xs text-muted-foreground">revenue</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="properties" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Property Types */}
              <Card>
                <CardHeader>
                  <CardTitle>Property Types Distribution</CardTitle>
                  <CardDescription>
                    Breakdown of property categories
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {propertyTypes.map((type) => (
                      <div key={type.type} className="space-y-2">
                        <div className="flex justify-between">
                          <span>{type.type}</span>
                          <span>{type.count} ({type.percentage}%)</span>
                        </div>
                        <Progress value={type.percentage} />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* City Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    Properties by City
                  </CardTitle>
                  <CardDescription>
                    Geographic distribution of listings
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {cityDistribution.map((city) => (
                      <div key={city.city} className="space-y-2">
                        <div className="flex justify-between">
                          <span>{city.city}</span>
                          <span>{city.properties} ({city.percentage}%)</span>
                        </div>
                        <Progress value={city.percentage} />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="users" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* User Demographics */}
              <Card>
                <CardHeader>
                  <CardTitle>User Demographics</CardTitle>
                  <CardDescription>
                    User base breakdown
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Property Seekers</span>
                        <span>75%</span>
                      </div>
                      <Progress value={75} />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Real Estate Agents</span>
                        <span>20%</span>
                      </div>
                      <Progress value={20} />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Investors</span>
                        <span>5%</span>
                      </div>
                      <Progress value={5} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* User Engagement */}
              <Card>
                <CardHeader>
                  <CardTitle>User Engagement</CardTitle>
                  <CardDescription>
                    How users interact with the platform
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <span className="text-sm">Daily Active Users</span>
                      <span className="font-semibold">342</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <span className="text-sm">Average Session Duration</span>
                      <span className="font-semibold">8m 24s</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <span className="text-sm">Properties Viewed per Session</span>
                      <span className="font-semibold">4.2</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <span className="text-sm">Inquiry Conversion Rate</span>
                      <span className="font-semibold">12.5%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}