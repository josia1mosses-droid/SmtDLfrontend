'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  MessageSquare, 
  Search, 
  Filter,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  Eye,
  Reply,
  Calendar,
  User,
  Tag,
  Flag,
  RefreshCw,
  Download,
  Trash2,
  UserCheck
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface SupportTicket {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  userId: string;
  assignedTo?: string;
  adminReply?: string;
  userReply?: string;
  createdAt: string;
  updatedAt: string;
  closedAt?: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  };
}

const categories = [
  'Account Issues',
  'Property Listing',
  'Payment & Billing',
  'Technical Support',
  'Report a Problem',
  'Feature Request',
  'Other'
];

const priorities = [
  { value: 'low', label: 'Low', color: 'bg-green-100 text-green-800' },
  { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'high', label: 'High', color: 'bg-red-100 text-red-800' },
  { value: 'urgent', label: 'Urgent', color: 'bg-red-200 text-red-900' }
];

const statusConfig = {
  open: { icon: AlertCircle, color: 'bg-yellow-100 text-yellow-800', label: 'Open' },
  in_progress: { icon: Clock, color: 'bg-blue-100 text-blue-800', label: 'In Progress' },
  resolved: { icon: CheckCircle, color: 'bg-green-100 text-green-800', label: 'Resolved' },
  closed: { icon: XCircle, color: 'bg-gray-100 text-gray-800', label: 'Closed' }
};

export default function AdminSupportPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isUpdating, setIsUpdating] = useState(false);
  
  // Reply form state
  const [replyForm, setReplyForm] = useState({
    status: '',
    adminReply: '',
    assignedTo: ''
  });

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchTickets();
    }
  }, [user]);

  const fetchTickets = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/support/tickets');
      const data = await response.json();
      
      if (response.ok) {
        setTickets(data.tickets || []);
      } else {
        throw new Error(data.error || 'Failed to fetch tickets');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch support tickets",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateTicket = async (ticketId: string) => {
    if (!replyForm.status && !replyForm.adminReply && !replyForm.assignedTo) {
      toast({
        title: "Error",
        description: "Please provide at least one update",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsUpdating(true);
      const response = await fetch(`/api/support/tickets/${ticketId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(replyForm),
      });

      const data = await response.json();
      
      if (response.ok) {
        toast({
          title: "Success",
          description: "Ticket updated successfully",
        });
        
        // Update ticket in state
        setTickets(prev => prev.map(t => 
          t.id === ticketId ? { ...t, ...data.ticket } : t
        ));
        
        if (selectedTicket?.id === ticketId) {
          setSelectedTicket(prev => prev ? { ...prev, ...data.ticket } : null);
        }
        
        // Reset form
        setReplyForm({
          status: '',
          adminReply: '',
          assignedTo: ''
        });
      } else {
        throw new Error(data.error || 'Failed to update ticket');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update ticket",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteTicket = async (ticketId: string) => {
    if (!confirm('Are you sure you want to delete this ticket? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/support/tickets/${ticketId}`, {
        method: 'DELETE',
      });

      const data = await response.json();
      
      if (response.ok) {
        toast({
          title: "Success",
          description: "Ticket deleted successfully",
        });
        
        // Remove ticket from state
        setTickets(prev => prev.filter(t => t.id !== ticketId));
        
        if (selectedTicket?.id === ticketId) {
          setSelectedTicket(null);
        }
      } else {
        throw new Error(data.error || 'Failed to delete ticket');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete ticket",
        variant: "destructive",
      });
    }
  };

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.ticketNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || ticket.priority === priorityFilter;
    const matchesCategory = categoryFilter === 'all' || ticket.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
  });

  const getPriorityConfig = (priority: string) => {
    return priorities.find(p => p.value === priority) || priorities[1];
  };

  const getStatusConfig = (status: string) => {
    return statusConfig[status as keyof typeof statusConfig] || statusConfig.open;
  };

  const getStats = () => {
    const total = tickets.length;
    const open = tickets.filter(t => t.status === 'open').length;
    const inProgress = tickets.filter(t => t.status === 'in_progress').length;
    const resolved = tickets.filter(t => t.status === 'resolved').length;
    const closed = tickets.filter(t => t.status === 'closed').length;
    const urgent = tickets.filter(t => t.priority === 'urgent').length;
    
    return { total, open, inProgress, resolved, closed, urgent };
  };

  if (!user?.role === 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle className="text-center">Access Denied</CardTitle>
            <CardDescription className="text-center">
              You don't have permission to access this page.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const stats = getStats();

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
                <MessageSquare className="h-8 w-8" />
                Support Ticket Management
              </h1>
              <p className="text-muted-foreground">
                Manage and respond to customer support requests
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Button 
                variant="outline" 
                size="sm"
                onClick={fetchTickets}
                disabled={isLoading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Tickets</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.total}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.urgent} urgent
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Open</CardTitle>
                <AlertCircle className="h-4 w-4 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{stats.open}</div>
                <p className="text-xs text-muted-foreground">
                  Need attention
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">In Progress</CardTitle>
                <Clock className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{stats.inProgress}</div>
                <p className="text-xs text-muted-foreground">
                  Being handled
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Resolved</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{stats.resolved + stats.closed}</div>
                <p className="text-xs text-muted-foreground">
                  Completed
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">Filters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search tickets, users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full lg:w-48">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger className="w-full lg:w-48">
                    <SelectValue placeholder="Filter by priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priority</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-full lg:w-48">
                    <SelectValue placeholder="Filter by category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Tickets List */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Support Tickets</CardTitle>
              <CardDescription>
                Click on any ticket to view details and respond
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p>Loading tickets...</p>
                </div>
              ) : filteredTickets.length === 0 ? (
                <div className="text-center py-8">
                  <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    {searchTerm || statusFilter !== 'all' || priorityFilter !== 'all' || categoryFilter !== 'all'
                      ? 'No tickets found matching your criteria'
                      : 'No support tickets yet'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredTickets.map((ticket) => {
                    const StatusIcon = getStatusConfig(ticket.status).icon;
                    const priorityConfig = getPriorityConfig(ticket.priority);
                    
                    return (
                      <Card key={ticket.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedTicket(ticket)}>
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="font-semibold text-lg">{ticket.title}</h3>
                                <Badge variant="outline">{ticket.ticketNumber}</Badge>
                                <Badge className={priorityConfig.color}>
                                  {priorityConfig.label}
                                </Badge>
                                <Badge className={getStatusConfig(ticket.status).color}>
                                  <StatusIcon className="h-3 w-3 mr-1" />
                                  {getStatusConfig(ticket.status).label}
                                </Badge>
                              </div>
                              <p className="text-muted-foreground mb-2 line-clamp-2">
                                {ticket.description}
                              </p>
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <div className="flex items-center gap-1">
                                  <User className="h-3 w-3" />
                                  {ticket.user.name} ({ticket.user.email})
                                </div>
                                <div className="flex items-center gap-1">
                                  <Tag className="h-3 w-3" />
                                  {ticket.category}
                                </div>
                                <div className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  {format(new Date(ticket.createdAt), 'MMM dd, yyyy')}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedTicket(ticket);
                                }}
                              >
                                <Eye className="h-4 w-4 mr-2" />
                                View
                              </Button>
                            </div>
                          </div>
                          
                          {(ticket.adminReply || ticket.userReply) && (
                            <div className="border-t pt-4 mt-4">
                              <div className="text-sm text-muted-foreground mb-2">Recent Activity:</div>
                              {ticket.adminReply && (
                                <div className="bg-blue-50 p-3 rounded-lg mb-2">
                                  <div className="font-medium text-sm text-blue-800 mb-1">Admin Reply:</div>
                                  <p className="text-sm text-blue-700 line-clamp-2">{ticket.adminReply}</p>
                                </div>
                              )}
                              {ticket.userReply && (
                                <div className="bg-gray-50 p-3 rounded-lg">
                                  <div className="font-medium text-sm text-gray-800 mb-1">User Reply:</div>
                                  <p className="text-sm text-gray-700 line-clamp-2">{ticket.userReply}</p>
                                </div>
                              )}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Ticket Detail Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-xl mb-2">{selectedTicket.title}</CardTitle>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline">{selectedTicket.ticketNumber}</Badge>
                    <Badge className={getPriorityConfig(selectedTicket.priority).color}>
                      {getPriorityConfig(selectedTicket.priority).label}
                    </Badge>
                    <Badge className={getStatusConfig(selectedTicket.status).color}>
                      {getStatusConfig(selectedTicket.status).label}
                    </Badge>
                  </div>
                  <CardDescription>
                    {selectedTicket.category} • Created on {format(new Date(selectedTicket.createdAt), 'MMM dd, yyyy HH:mm')}
                  </CardDescription>
                  <div className="flex items-center gap-4 mt-2 text-sm">
                    <div className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {selectedTicket.user.name}
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" />
                      {selectedTicket.user.email}
                    </div>
                    {selectedTicket.user.phone && (
                      <div className="flex items-center gap-1">
                        <MessageSquare className="h-3 w-3" />
                        {selectedTicket.user.phone}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDeleteTicket(selectedTicket.id)}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedTicket(null)}
                  >
                    ×
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="font-medium mb-2">Description:</h4>
                <p className="text-muted-foreground">{selectedTicket.description}</p>
              </div>

              {selectedTicket.userReply && (
                <div>
                  <h4 className="font-medium mb-2">User Reply:</h4>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-800">{selectedTicket.userReply}</p>
                  </div>
                </div>
              )}

              {selectedTicket.adminReply && (
                <div>
                  <h4 className="font-medium mb-2">Previous Admin Reply:</h4>
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-blue-800">{selectedTicket.adminReply}</p>
                  </div>
                </div>
              )}

              <div className="border-t pt-6">
                <h4 className="font-medium mb-4">Update Ticket:</h4>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="status">Status</Label>
                      <Select value={replyForm.status} onValueChange={(value) => setReplyForm(prev => ({ ...prev, status: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Update status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="open">Open</SelectItem>
                          <SelectItem value="in_progress">In Progress</SelectItem>
                          <SelectItem value="resolved">Resolved</SelectItem>
                          <SelectItem value="closed">Closed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="assignedTo">Assign To</Label>
                      <Input
                        id="assignedTo"
                        value={replyForm.assignedTo}
                        onChange={(e) => setReplyForm(prev => ({ ...prev, assignedTo: e.target.value }))}
                        placeholder="Admin name or email"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="adminReply">Admin Reply</Label>
                    <Textarea
                      id="adminReply"
                      value={replyForm.adminReply}
                      onChange={(e) => setReplyForm(prev => ({ ...prev, adminReply: e.target.value }))}
                      placeholder="Type your response to the user..."
                      rows={4}
                    />
                  </div>

                  <div className="flex justify-end gap-4">
                    <Button
                      variant="outline"
                      onClick={() => setReplyForm({ status: '', adminReply: '', assignedTo: '' })}
                    >
                      Clear
                    </Button>
                    <Button
                      onClick={() => handleUpdateTicket(selectedTicket.id)}
                      disabled={isUpdating}
                    >
                      {isUpdating ? 'Updating...' : 'Update Ticket'}
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}