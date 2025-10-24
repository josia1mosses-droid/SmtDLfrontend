'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FileText, 
  Download, 
  TrendingUp, 
  Users, 
  Building2,
  DollarSign,
  Calendar,
  BarChart3,
  PieChart,
  Activity
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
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

interface ReportData {
  overview: {
    totalRevenue: number;
    totalListings: number;
    totalUsers: number;
    activeAgents: number;
    monthlyGrowth: number;
  };
  listingsByMonth: Array<{ month: string; listings: number; revenue: number }>;
  userGrowth: Array<{ month: string; users: number; agents: number }>;
  propertyTypes: Array<{ type: string; count: number; percentage: number }>;
  topAgents: Array<{ name: string; listings: number; revenue: number }>;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function Reports() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('30d');

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchReportData();
    }
  }, [user, selectedPeriod]);

  const fetchReportData = async () => {
    try {
      setIsLoading(true);
      // Mock data for now
      const mockData: ReportData = {
        overview: {
          totalRevenue: 2450000,
          totalListings: 1247,
          totalUsers: 5432,
          activeAgents: 89,
          monthlyGrowth: 12.5
        },
        listingsByMonth: [
          { month: 'Jan', listings: 98, revenue: 180000 },
          { month: 'Feb', listings: 112, revenue: 205000 },
          { month: 'Mar', listings: 125, revenue: 230000 },
          { month: 'Apr', listings: 108, revenue: 195000 },
          { month: 'May', listings: 142, revenue: 265000 },
          { month: 'Jun', listings: 156, revenue: 290000 }
        ],
        userGrowth: [
          { month: 'Jan', users: 4200, agents: 65 },
          { month: 'Feb', users: 4450, agents: 70 },
          { month: 'Mar', users: 4780, agents: 75 },
          { month: 'Apr', users: 5100, agents: 80 },
          { month: 'May', users: 5320, agents: 85 },
          { month: 'Jun', users: 5432, agents: 89 }
        ],
        propertyTypes: [
          { type: 'Apartments', count: 523, percentage: 42 },
          { type: 'Houses', count: 412, percentage: 33 },
          { type: 'Land', count: 187, percentage: 15 },
          { type: 'Commercial', count: 125, percentage: 10 }
        ],
        topAgents: [
          { name: 'Agent Smith', listings: 45, revenue: 85000 },
          { name: 'Jane Wilson', listings: 38, revenue: 72000 },
          { name: 'Michael Brown', listings: 32, revenue: 58000 },
          { name: 'Sarah Davis', listings: 28, revenue: 52000 },
          { name: 'John Johnson', listings: 25, revenue: 48000 }
        ]
      };
      setReportData(mockData);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch report data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportReport = (format: 'pdf' | 'excel') => {
    toast({
      title: "Export Started",
      description: `Generating ${format.toUpperCase()} report...`,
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
          <p>Loading reports...</p>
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
              <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
                <FileText className="h-8 w-8" />
                Reports & Analytics
              </h1>
              <p className="text-muted-foreground">
                Comprehensive platform performance reports
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => handleExportReport('excel')}>
                <Download className="h-4 w-4 mr-2" />
                Export Excel
              </Button>
              <Button onClick={() => handleExportReport('pdf')}>
                <Download className="h-4 w-4 mr-2" />
                Export PDF
              </Button>
            </div>
          </div>

          {/* Period Selector */}
          <div className="flex gap-2 mb-6">
            {['7d', '30d', '90d', '1y'].map((period) => (
              <Button
                key={period}
                variant={selectedPeriod === period ? 'default' : 'outline'}
                onClick={() => setSelectedPeriod(period)}
              >
                {period === '7d' && 'Last 7 days'}
                {period === '30d' && 'Last 30 days'}
                {period === '90d' && 'Last 90 days'}
                {period === '1y' && 'Last year'}
              </Button>
            ))}
          </div>

          {/* Overview Cards */}
          {reportData && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    ${reportData.overview.totalRevenue.toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground flex items-center">
                    <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                    +{reportData.overview.monthlyGrowth}% from last month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Listings</CardTitle>
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{reportData.overview.totalListings}</div>
                  <p className="text-xs text-muted-foreground">
                    Active properties
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{reportData.overview.totalUsers}</div>
                  <p className="text-xs text-muted-foreground">
                    Registered users
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Agents</CardTitle>
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{reportData.overview.activeAgents}</div>
                  <p className="text-xs text-muted-foreground">
                    Verified agents
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Growth Rate</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{reportData.overview.monthlyGrowth}%</div>
                  <p className="text-xs text-muted-foreground">
                    Monthly growth
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Detailed Reports */}
          <Tabs defaultValue="listings" className="space-y-6">
            <TabsList>
              <TabsTrigger value="listings">Listings</TabsTrigger>
              <TabsTrigger value="users">Users</TabsTrigger>
              <TabsTrigger value="agents">Agents</TabsTrigger>
              <TabsTrigger value="financial">Financial</TabsTrigger>
            </TabsList>

            <TabsContent value="listings" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Listings Over Time */}
                {reportData?.listingsByMonth && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <BarChart3 className="h-5 w-5" />
                        Listings Over Time
                      </CardTitle>
                      <CardDescription>
                        Monthly listing trends and revenue
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={reportData.listingsByMonth}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="month" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="listings" fill="#8884d8" name="Listings" />
                          <Bar dataKey="revenue" fill="#82ca9d" name="Revenue" />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                )}

                {/* Property Types Distribution */}
                {reportData?.propertyTypes && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <PieChart className="h-5 w-5" />
                        Property Types Distribution
                      </CardTitle>
                      <CardDescription>
                        Breakdown of listings by property type
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <RePieChart>
                          <Pie
                            data={reportData.propertyTypes}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ type, percentage }) => `${type} ${percentage}%`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="count"
                          >
                            {reportData.propertyTypes.map((entry, index) => (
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

            <TabsContent value="users" className="space-y-6">
              {/* User Growth Chart */}
              {reportData?.userGrowth && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5" />
                      User Growth Trends
                    </CardTitle>
                    <CardDescription>
                      Monthly user and agent registration trends
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={400}>
                      <LineChart data={reportData.userGrowth}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Line 
                          type="monotone" 
                          dataKey="users" 
                          stroke="#8884d8" 
                          strokeWidth={2}
                          name="Users"
                        />
                        <Line 
                          type="monotone" 
                          dataKey="agents" 
                          stroke="#82ca9d" 
                          strokeWidth={2}
                          name="Agents"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="agents" className="space-y-6">
              {/* Top Performing Agents */}
              {reportData?.topAgents && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5" />
                      Top Performing Agents
                    </CardTitle>
                    <CardDescription>
                      Agents with the most listings and revenue
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {reportData.topAgents.map((agent, index) => (
                        <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <Badge variant="secondary">#{index + 1}</Badge>
                            <div>
                              <h3 className="font-medium">{agent.name}</h3>
                              <p className="text-sm text-muted-foreground">
                                {agent.listings} listings • ${agent.revenue.toLocaleString()} revenue
                              </p>
                            </div>
                          </div>
                          <Button variant="outline" size="sm">
                            View Details
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="financial" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Revenue Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold mb-2">
                      ${reportData?.overview.totalRevenue.toLocaleString()}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Total revenue this period
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Average Revenue per Listing</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold mb-2">
                      ${Math.round(reportData?.overview.totalRevenue / reportData?.overview.totalListings).toLocaleString()}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Per listing average
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Commission Generated</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold mb-2">
                      ${Math.round(reportData?.overview.totalRevenue * 0.1).toLocaleString()}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      10% platform commission
                    </p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}