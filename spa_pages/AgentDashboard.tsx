import { useState, useEffect } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import { Plus, TrendingUp, TrendingDown, DollarSign, Calendar, Building2, Eye, BarChart3, Users, Phone, Star, ArrowUpRight, ArrowDownRight, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PropertyCard } from "@/components/PropertyCard";
import { fetchProperties } from "@/data/properties";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { MpesaPaymentForm } from "@/components/MpesaPaymentForm";
import { StripePaymentForm } from "@/components/StripePaymentForm";
import { analyticsApi } from "@/api/analyticsApi";
import { subscriptionApi } from "@/api/subscriptionApi";
import type { AgentAnalytics, AppUser } from "@/types/property";

function AgentOverview() {
  const { user } = useAuth() as { user: AppUser };
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<"monthly" | "annual">("monthly");
  
  const [agentProperties, setAgentProperties] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<AgentAnalytics | null>(null);
  const [subscriptionPlans, setSubscriptionPlans] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    
    const fetchData = async () => {
      try {
        const [properties, analyticsData, plans] = await Promise.all([
          fetchProperties(),
          analyticsApi.getAgentAnalytics(),
          subscriptionApi.getPlans()
        ]);
        
        if (!mounted) return;
        
        setAgentProperties((properties || []).filter((p: any) => p.agentId === user?.id));
        setAnalytics({
          ...analyticsData,
          conversionRate: (analyticsData as any).conversionRate || 0,
          avgResponseTime: (analyticsData as any).avgResponseTime || 0,
          featuredListings: (analyticsData as any).featuredListings || 0,
          monthlyViews: ((analyticsData as any).monthlyViews || []).map((mv: any) => ({
            ...mv,
            inquiries: mv.inquiries || 0,
            earnings: mv.earnings || 0,
          })),
        });
        setSubscriptionPlans(plans);
      } catch (e) {
        console.error('Error fetching data:', e);
        setError('Failed to load dashboard data. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();

    return () => { mounted = false; };
  }, [user]);
  
  const trialDaysLeft = user?.trialEndsAt
    ? Math.ceil((new Date(user.trialEndsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : 0;

  const monthlyPlan = subscriptionPlans.find(plan => plan.interval === 'monthly');
  const annualPlan = subscriptionPlans.find(plan => plan.interval === 'annual');

  const calculateChange = (current: number, previous: number) => {
    if (!previous) return { change: "+0%", changeType: "increase" as const };
    const percentChange = ((current - previous) / previous) * 100;
    return {
      change: `${percentChange >= 0 ? "+" : ""}${percentChange.toFixed(1)}%`,
      changeType: percentChange >= 0 ? "increase" as const : "decrease" as const
    };
  };

  const stats = analytics ? [
    {
      title: "Total Listings",
      value: analytics.totalListings.toString(),
      icon: Building2,
      color: "bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20",
      iconColor: "text-primary",
      ...calculateChange(analytics.totalListings, analytics.totalListings - 
        (analytics.listingsByStatus.sale + analytics.listingsByStatus.rent + analytics.listingsByStatus.buy))
    },
    {
      title: "Total Views",
      value: analytics.totalViews.toLocaleString(),
      icon: Eye,
      color: "bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20",
      iconColor: "text-blue-500",
      ...calculateChange(
        analytics.totalViews,
        analytics.monthlyViews[analytics.monthlyViews.length - 2]?.views || 0
      )
    },
    {
      title: "Properties by Status",
      value: `${analytics.listingsByStatus.sale} Sale | ${analytics.listingsByStatus.rent} Rent`,
      icon: Building2,
      color: "bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20",
      iconColor: "text-green-500",
      change: "+0%",
      changeType: "increase" as const
    },
    {
      title: "Average Price",
      value: `TSh ${analytics.averagePrice.toLocaleString()}`,
      icon: DollarSign,
      color: "bg-gradient-to-br from-orange-500/10 to-orange-500/5 border-orange-500/20",
      iconColor: "text-orange-500",
      change: "+0%",
      changeType: "increase" as const
    },
  ] : [];

  // Declare missing variables
  const performanceData = analytics?.monthlyViews || [];
  const conversionRate = analytics?.conversionRate || 0;
  const avgResponseTime = analytics?.avgResponseTime || 0;
  const featuredListings = analytics?.featuredListings || 0;
  const monthlyViews = analytics?.monthlyViews?.[analytics.monthlyViews.length - 1]?.views || 0;
  const monthlyInquiries = analytics?.monthlyViews?.[analytics.monthlyViews.length - 1]?.inquiries || 0;
  const monthlyPrice = monthlyPlan?.price || 0;
  const annualPrice = annualPlan?.price || 0;

  const handleUpgrade = (plan: "monthly" | "annual") => {
    setSelectedPlan(plan);
    setShowPaymentDialog(true);
  };

  const handlePaymentSuccess = () => {
    setShowPaymentDialog(false);
  };

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Agent Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user?.name}</p>
        </div>
  <Button className="gap-2" onClick={() => navigate("/properties/my")}>
          <Plus className="w-4 h-4" />
          Add Property
        </Button>
      </div>

      {/* Trial Status Alert */}
      {user?.subscriptionActive && trialDaysLeft > 0 && (
        <Card className={`${trialDaysLeft <= 7 ? "border-destructive bg-destructive/5" : "border-primary bg-primary/5"}`}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold mb-1 flex items-center gap-2">
                  {trialDaysLeft <= 7 ? "⚠️ Trial Ending Soon" : "🎉 Free Trial Active"}
                  <Badge variant={trialDaysLeft <= 7 ? "destructive" : "default"}>
                    {trialDaysLeft} days left
                  </Badge>
                </h3>
                <p className="text-sm text-muted-foreground">
                  Your trial expires on{" "}
                  {user?.trialEndsAt
                    ? new Date(user.trialEndsAt).toLocaleDateString()
                    : "N/A"}
                </p>
              </div>
              <Button onClick={() => handleUpgrade("monthly")}>
                Upgrade Now
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Enhanced Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.title} className={stat.color}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className={`w-4 h-4 ${stat.iconColor}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold mb-1">{stat.value}</div>
              <div className="flex items-center gap-1 text-xs">
                {stat.changeType === "increase" ? (
                  <ArrowUpRight className="w-3 h-3 text-green-500" />
                ) : (
                  <ArrowDownRight className="w-3 h-3 text-red-500" />
                )}
                <span className={stat.changeType === "increase" ? "text-green-500" : "text-red-500"}>
                  {stat.change}
                </span>
                <span className="text-muted-foreground">vs last month</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Performance Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Performance Overview
            </CardTitle>
            <CardDescription>Your property performance over the last 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {performanceData.slice(-3).map((month, index) => (
                <div key={month.month} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{month.month}</span>
                    <span className="text-muted-foreground">TSh {month.earnings.toLocaleString()}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Views</div>
                      <div className="text-sm font-medium">{month.views}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Inquiries</div>
                      <div className="text-sm font-medium">{month.inquiries}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Conversion</div>
                      <div className="text-sm font-medium">{((month.inquiries / month.views) * 100).toFixed(1)}%</div>
                    </div>
                  </div>
                  <Progress value={(month.earnings / 60000) * 100} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Key Metrics
            </CardTitle>
            <CardDescription>Your performance indicators</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Conversion Rate</span>
                <span className="text-sm font-medium">{conversionRate}%</span>
              </div>
              <Progress value={conversionRate} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Avg Response Time</span>
                <span className="text-sm font-medium">{avgResponseTime}h</span>
              </div>
              <Progress value={(1 - avgResponseTime / 24) * 100} className="h-2" />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Featured Listings</span>
                <span className="text-sm font-medium">{featuredListings}/{agentProperties.length}</span>
              </div>
              <Progress value={agentProperties.length > 0 ? (featuredListings / agentProperties.length) * 100 : 0} className="h-2" />
            </div>

            <div className="pt-4 border-t">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-primary">{monthlyViews}</div>
                  <div className="text-xs text-muted-foreground">Monthly Views</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-500">{monthlyInquiries}</div>
                  <div className="text-xs text-muted-foreground">Monthly Inquiries</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest inquiries and property views</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { type: "inquiry", property: "Modern 3BR Apartment", time: "2 hours ago", contact: "+255 712 345 678" },
              { type: "view", property: "Spacious Villa in Mikocheni", time: "5 hours ago", views: 15 },
              { type: "inquiry", property: "Luxury Penthouse - Oysterbay", time: "1 day ago", contact: "+255 755 123 456" },
              { type: "view", property: "Affordable 2BR Flat - Kinondoni", time: "2 days ago", views: 23 },
            ].map((activity, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    activity.type === "inquiry" ? "bg-green-100" : "bg-blue-100"
                  }`}>
                    {activity.type === "inquiry" ? (
                      <Phone className="w-4 h-4 text-green-600" />
                    ) : (
                      <Eye className="w-4 h-4 text-blue-600" />
                    )}
                  </div>
                  <div>
                    <div className="font-medium text-sm">{activity.property}</div>
                    <div className="text-xs text-muted-foreground">{activity.time}</div>
                  </div>
                </div>
                <div className="text-right">
                  {activity.type === "inquiry" ? (
                    <div className="text-sm font-medium">{activity.contact}</div>
                  ) : (
                    <div className="text-sm text-muted-foreground">{activity.views} views</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Subscription Plans */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-primary shadow-lg shadow-primary/10">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Monthly Plan</CardTitle>
              <Badge>Popular</Badge>
            </div>
            <CardDescription>Perfect for getting started</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="text-3xl font-bold">TSh {monthlyPrice.toLocaleString()}</div>
              <div className="text-sm text-muted-foreground">per month</div>
            </div>
            <ul className="space-y-2 mb-4 text-sm">
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                Unlimited property listings
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                Priority customer support
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                Advanced analytics
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                Featured listing priority
              </li>
            </ul>
            <Button 
              className="w-full" 
              onClick={() => handleUpgrade("monthly")}
            >
              Subscribe Monthly
            </Button>
          </CardContent>
        </Card>

        <Card className="border-orange-500 shadow-lg shadow-orange-500/10">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Annual Plan</CardTitle>
              <Badge variant="secondary">Save 17%</Badge>
            </div>
            <CardDescription>Best value for serious agents</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="text-3xl font-bold">TSh {annualPrice.toLocaleString()}</div>
              <div className="text-sm text-muted-foreground">
                per year (TSh {Math.round(annualPrice / 12).toLocaleString()}/month)
              </div>
            </div>
            <ul className="space-y-2 mb-4 text-sm">
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                Everything in Monthly plan
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                2 months free
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                Featured listings priority
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                Dedicated account manager
              </li>
            </ul>
            <Button 
              className="w-full bg-orange-600 hover:bg-orange-700" 
              onClick={() => handleUpgrade("annual")}
            >
              Subscribe Annually
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* My Listings */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>My Listings</CardTitle>
              <CardDescription>Manage your property listings</CardDescription>
            </div>
            <Button variant="outline" onClick={() => navigate("/properties/my")}>
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {agentProperties.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {agentProperties.slice(0, 3).map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-5xl mb-4">📝</div>
              <h3 className="text-xl font-semibold mb-2">No listings yet</h3>
              <p className="text-muted-foreground mb-4">
                Start adding properties to reach potential buyers
              </p>
              <Button>Add Your First Property</Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              Subscribe to {selectedPlan === "monthly" ? "Monthly" : "Annual"} Plan
            </DialogTitle>
            <DialogDescription>
              Choose your payment method to complete subscription
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="mpesa" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="mpesa">M-Pesa</TabsTrigger>
              <TabsTrigger value="stripe">Card</TabsTrigger>
            </TabsList>
            <TabsContent value="mpesa" className="mt-4">
              <MpesaPaymentForm
                propertyId={0} // subscription payments aren't tied to a property; backend accepts numeric id placeholder
                amount={selectedPlan === "monthly" ? monthlyPrice : annualPrice}
                onSuccess={handlePaymentSuccess}
                onCancel={() => setShowPaymentDialog(false)}
              />
            </TabsContent>
            <TabsContent value="stripe" className="mt-4">
              <StripePaymentForm
                amount={selectedPlan === "monthly" ? monthlyPrice : annualPrice}
                onSuccess={handlePaymentSuccess}
                onCancel={() => setShowPaymentDialog(false)}
              />
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function AgentDashboard() {
  return (
    <Routes>
      <Route index element={<AgentOverview />} />
      <Route path="listings" element={<div className="p-8"><h2 className="text-2xl font-bold">My Listings (Coming Soon)</h2></div>} />
    </Routes>
  );
}
