'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Building2, 
  Search, 
  Shield,
  CheckCircle,
  XCircle,
  Mail,
  Phone,
  Calendar,
  Eye,
  Edit,
  UserCheck,
  UserX,
  Star
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface AgentProfile {
  id: number;
  user: string;
  user_email: string;
  user_username: string;
  agency_name: string;
  phone: string;
  verified: boolean;
  subscription_active: boolean;
  subscription_expires?: string;
}

export default function AgentManagementPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [agents, setAgents] = useState<AgentProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAgents();
    }
  }, [user]);

  const fetchAgents = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/user_management/agent-profiles/');
      const data = await response.json();
      
      if (response.ok) {
        setAgents(data.results || data || []);
      } else {
        throw new Error(data.error || 'Failed to fetch agents');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch agents",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyAgent = async (agentId: number) => {
    try {
      const response = await fetch(`/api/user_management/agent-profiles/${agentId}/verify_agent/`, {
        method: 'POST',
      });
      const data = await response.json();
      
      if (response.ok) {
        toast({
          title: "Success",
          description: data.message,
        });
        fetchAgents();
      } else {
        throw new Error(data.error || 'Failed to verify agent');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to verify agent",
        variant: "destructive",
      });
    }
  };

  const handleActivateSubscription = async (agentId: number) => {
    try {
      const response = await fetch(`/api/user_management/agent-profiles/${agentId}/activate_subscription/`, {
        method: 'POST',
      });
      const data = await response.json();
      
      if (response.ok) {
        toast({
          title: "Success",
          description: data.message,
        });
        fetchAgents();
      } else {
        throw new Error(data.error || 'Failed to activate subscription');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to activate subscription",
        variant: "destructive",
      });
    }
  };

  const filteredAgents = agents.filter(agent =>
    agent.user_username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    agent.agency_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    agent.user_email.toLowerCase().includes(searchTerm.toLowerCase())
  );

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

  const getVerificationBadgeColor = (verified: boolean) => {
    return verified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800';
  };

  const getSubscriptionBadgeColor = (active: boolean) => {
    return active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
                <Building2 className="h-8 w-8" />
                Agent Management
              </h1>
              <p className="text-muted-foreground">
                Manage agent profiles, verifications, and subscriptions
              </p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Agents</CardTitle>
                <Building2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{agents.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Verified Agents</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {agents.filter(agent => agent.verified).length}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {agents.filter(agent => agent.subscription_active).length}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Verification</CardTitle>
                <XCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {agents.filter(agent => !agent.verified).length}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Search */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Search Agents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by username, agency, or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardContent>
          </Card>

          {/* Agents Table */}
          <Card>
            <CardHeader>
              <CardTitle>Agents ({filteredAgents.length})</CardTitle>
              <CardDescription>
                Manage agent profiles and permissions
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p>Loading agents...</p>
                </div>
              ) : filteredAgents.length === 0 ? (
                <div className="text-center py-8">
                  <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No agents found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredAgents.map((agent) => (
                    <div key={agent.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                          <Building2 className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-medium">{agent.user_username}</h3>
                            <Badge className={getVerificationBadgeColor(agent.verified)}>
                              {agent.verified ? 'Verified' : 'Unverified'}
                            </Badge>
                            <Badge className={getSubscriptionBadgeColor(agent.subscription_active)}>
                              {agent.subscription_active ? 'Active' : 'Inactive'}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {agent.user_email}
                            </div>
                            {agent.phone && (
                              <div className="flex items-center gap-1">
                                <Phone className="h-3 w-3" />
                                {agent.phone}
                              </div>
                            )}
                            <div className="flex items-center gap-1">
                              <Building2 className="h-3 w-3" />
                              {agent.agency_name}
                            </div>
                          </div>
                          {agent.subscription_expires && (
                            <div className="text-sm text-muted-foreground mt-1">
                              Subscription expires: {format(new Date(agent.subscription_expires), 'MMM dd, yyyy')}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        {!agent.verified && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleVerifyAgent(agent.id)}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Verify
                          </Button>
                        )}
                        {!agent.subscription_active && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleActivateSubscription(agent.id)}
                          >
                            <Star className="h-4 w-4 mr-1" />
                            Activate
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

