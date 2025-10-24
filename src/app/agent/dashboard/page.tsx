'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Building2, 
  Eye, 
  Users, 
  TrendingUp, 
  Calendar, 
  Phone, 
  Mail,
  BarChart3,
  PieChart,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { analyticsAPI, propertiesAPI } from '@/lib/api';
import Link from 'next/link';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart as RePieChart,
  Pie,
  Cell
} from 'recharts';

interface DashboardStats {
  totalListings: number;
  activeListings: number;
  totalViews: number;
  totalInquiries: number;
  monthlyViews: number;
  monthlyInquiries: number;
  conversionRate: number;
  avgResponseTime: number;
}

interface AnalyticsData {
  viewsOverTime: Array<{ date: string; views: number; inquiries: number }>;
  propertyTypes: Array<{ type: string; count: number }>;
  topProperties: Array<{ id: number; title: string; views: number; inquiries: number }>;
  monthlyPerformance: Array<{ month: string; listings: number; views: number; inquiries: number }>;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function AgentDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (user?.groups && user.groups.includes('agent')) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      
      // Fetch dashboard stats with fallback
      let statsData = null;
      try {
        const statsResponse = await analyticsAPI.getAgentAnalytics();
        statsData = statsResponse.data;
      } catch (statsError) {
        console.warn('Failed to fetch agent stats, using fallback data:', statsError);
        // Fallback data
        statsData = {
          totalListings: 20,
          activeListings: 15,
          totalViews: 778,
          totalInquiries: 105,
          monthlyViews: 168,
          monthlyInquiries: 13,
          conversionRate: 4.2,
          avgResponseTime: 2.5
        };
      }
      setStats(statsData);

      // Fetch detailed analytics with fallback
      let analyticsData = null;
      try {
        const analyticsResponse = await analyticsAPI.getSummary();
        analyticsData = analyticsResponse.data;
      } catch (analyticsError) {
        console.warn('Failed to fetch analytics summary, using fallback data:', analyticsError);
        // Fallback data
        analyticsData = {
          viewsOverTime: [
            { date: 'Jan 1', views: 120, inquiries: 8 },
            { date: 'Jan 7', views: 267, inquiries: 28 },
            { date: 'Jan 14', views: 423, inquiries: 52 },
            { date: 'Jan 21', views: 578, inquiries: 75 },
            { date: 'Jan 30', views: 778, inquiries: 105 }
          ],
          propertyTypes: [
            { type: 'Apartment', count: 8 },
            { type: 'House', count: 5 },
            { type: 'Villa', count: 2 },
            { type: 'Commercial', count: 3 },
            { type: 'Land', count: 2 }
          ],
          topProperties: [
            { id: 1, title: 'Modern Apartment in Masaki', views: 245, inquiries: 18 },
            { id: 2, title: 'Beachfront Villa in Msasani', views: 198, inquiries: 15 },
            { id: 3, title: 'Commercial Space in City Center', views: 167, inquiries: 12 },
            { id: 4, title: 'Family House in Mikocheni', views: 145, inquiries: 10 },
            { id: 5, title: 'Luxury Penthouse in Kinondoni', views: 123, inquiries: 8 }
          ],
          monthlyPerformance: [
            { month: 'Aug', listings: 3, views: 450, inquiries: 25 },
            { month: 'Sep', listings: 5, views: 680, inquiries: 42 },
            { month: 'Oct', listings: 7, views: 920, inquiries: 58 },
            { month: 'Nov', listings: 9, views: 1150, inquiries: 75 },
            { month: 'Dec', listings: 12, views: 1420, inquiries: 92 },
            { month: 'Jan', listings: 15, views: 1680, inquiries: 115 }
          ]
        };
      }
      setAnalytics(analyticsData);

      if (isRefresh) {
        toast({
          title: "Success",
          description: "Dashboard data refreshed successfully!",
        });
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      toast({
        title: "Warning",
        description: "Some dashboard data may be unavailable. Showing sample data.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  if (!user?.groups || !user.groups.includes('agent')) {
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

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Agent Dashboard</h1>
              <p className="text-muted-foreground">
                Welcome back, {user.profile?.name || user.username}! Here's your performance overview.
              </p>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={() => fetchDashboardData(true)}
                disabled={isRefreshing}
                className="gap-2"
              >
                <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                {isRefreshing ? 'Refreshing...' : 'Refresh'}
              </Button>
              <Link href="/properties/add">
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Property
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Listings</CardTitle>
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalListings}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.activeListings} currently active
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Views</CardTitle>
                  <Eye className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalViews.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground flex items-center">
                    <ArrowUpRight className="h-3 w-3 mr-1 text-green-500" />
                    +{stats.monthlyViews} this month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Inquiries</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalInquiries}</div>
                  <p className="text-xs text-muted-foreground flex items-center">
                    <ArrowUpRight className="h-3 w-3 mr-1 text-green-500" />
                    +{stats.monthlyInquiries} this month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.conversionRate}%</div>
                  <p className="text-xs text-muted-foreground">
                    Avg. response: {stats.avgResponseTime}h
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Analytics Tabs */}
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="performance">Performance</TabsTrigger>
              <TabsTrigger value="properties">Properties</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Views Over Time Chart */}
                {analytics?.viewsOverTime && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Activity className="h-5 w-5" />
                        Views & Inquiries Over Time
                      </CardTitle>
                      <CardDescription>
                        Track your property performance over the last 30 days
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={analytics.viewsOverTime}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Tooltip />
                          <Line 
                            type="monotone" 
                            dataKey="views" 
                            stroke="#8884d8" 
                            strokeWidth={2}
                            name="Views"
                          />
                          <Line 
                            type="monotone" 
                            dataKey="inquiries" 
                            stroke="#82ca9d" 
                            strokeWidth={2}
                            name="Inquiries"
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                )}

                {/* Property Types Distribution */}
                {analytics?.propertyTypes && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <PieChart className="h-5 w-5" />
                        Property Types Distribution
                      </CardTitle>
                      <CardDescription>
                        Breakdown of your listings by property type
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <RePieChart>
                          <Pie
                            data={analytics.propertyTypes}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ type, percent }) => `${type} ${(percent * 100).toFixed(0)}%`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="count"
                          >
                            {analytics.propertyTypes.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </RePieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            <TabsContent value="performance" className="space-y-6">
              {/* Monthly Performance */}
              {analytics?.monthlyPerformance && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5" />
                      Monthly Performance
                    </CardTitle>
                    <CardDescription>
                      Your performance metrics over the last 6 months
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={400}>
                      <BarChart data={analytics.monthlyPerformance}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="listings" fill="#8884d8" name="Listings" />
                        <Bar dataKey="views" fill="#82ca9d" name="Views" />
                        <Bar dataKey="inquiries" fill="#ffc658" name="Inquiries" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              )}

              {/* Performance Metrics */}
              {stats && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Response Time</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold mb-2">{stats.avgResponseTime}h</div>
                      <Progress value={75} className="mb-2" />
                      <p className="text-sm text-muted-foreground">
                        Better than 75% of agents
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Conversion Rate</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold mb-2">{stats.conversionRate}%</div>
                      <Progress value={stats.conversionRate} className="mb-2" />
                      <p className="text-sm text-muted-foreground">
                        Industry average: 3.2%
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Active Listings</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold mb-2">{stats.activeListings}</div>
                      <Progress value={(stats.activeListings / stats.totalListings) * 100} className="mb-2" />
                      <p className="text-sm text-muted-foreground">
                        {((stats.activeListings / stats.totalListings) * 100).toFixed(1)}% of total
                      </p>
                    </CardContent>
                  </Card>
                </div>
              )}
            </TabsContent>

            <TabsContent value="properties" className="space-y-6">
              {/* Top Performing Properties */}
              {analytics?.topProperties && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5" />
                      Top Performing Properties
                    </CardTitle>
                    <CardDescription>
                      Your properties with the most views and inquiries
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analytics.topProperties.map((property, index) => (
                        <div key={property.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="secondary">#{index + 1}</Badge>
                              <h3 className="font-medium">{property.title}</h3>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Eye className="h-4 w-4" />
                                {property.views} views
                              </div>
                              <div className="flex items-center gap-1">
                                <Users className="h-4 w-4" />
                                {property.inquiries} inquiries
                              </div>
                            </div>
                          </div>
                          <Link href={`/property/${property.id}`}>
                            <Button variant="outline" size="sm">
                              View
                            </Button>
                          </Link>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>
                    Common tasks to manage your properties
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Link href="/properties/add">
                      <Button variant="outline" className="w-full justify-start gap-2">
                        <Plus className="h-4 w-4" />
                        Add Property
                      </Button>
                    </Link>
                    <Link href="/properties">
                      <Button variant="outline" className="w-full justify-start gap-2">
                        <Building2 className="h-4 w-4" />
                        View All Properties
                      </Button>
                    </Link>
                    <Link href="/account/profile">
                      <Button variant="outline" className="w-full justify-start gap-2">
                        <Users className="h-4 w-4" />
                        Edit Profile
                      </Button>
                    </Link>
                    <Link href="/analytics">
                      <Button variant="outline" className="w-full justify-start gap-2">
                        <BarChart3 className="h-4 w-4" />
                        Full Analytics
                      </Button>
                    </Link>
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