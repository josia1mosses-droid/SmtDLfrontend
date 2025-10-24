'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import { 
  Mail, 
  Phone, 
  Calendar, 
  MessageSquare, 
  Send, 
  Clock,
  User,
  AlertTriangle,
  CheckCircle,
  Archive,
  Settings
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ContactRequest {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'pending' | 'answered' | 'closed';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  response?: string;
}

interface ContactRequestDialogProps {
  request: ContactRequest | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (updatedRequest: ContactRequest) => void;
}

export default function ContactRequestDialog({ 
  request, 
  isOpen, 
  onClose, 
  onUpdate 
}: ContactRequestDialogProps) {
  const { toast } = useToast();
  const [response, setResponse] = useState(request?.response || '');
  const [status, setStatus] = useState(request?.status || 'pending');
  const [priority, setPriority] = useState(request?.priority || 'medium');
  const [isSending, setIsSending] = useState(false);

  if (!request) return null;

  const handleSendResponse = async () => {
    if (!response.trim()) {
      toast({
        title: "Error",
        description: "Please enter a response message",
        variant: "destructive",
      });
      return;
    }

    setIsSending(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const updatedRequest = {
        ...request,
        response,
        status: 'answered' as const,
      };
      
      onUpdate(updatedRequest);
      toast({
        title: "Response Sent",
        description: "Your response has been sent to the user",
      });
      
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send response",
        variant: "destructive",
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleUpdateStatus = (newStatus: typeof status) => {
    setStatus(newStatus);
    const updatedRequest = {
      ...request,
      status: newStatus,
    };
    onUpdate(updatedRequest);
  };

  const handleUpdatePriority = (newPriority: typeof priority) => {
    setPriority(newPriority);
    const updatedRequest = {
      ...request,
      priority: newPriority,
    };
    onUpdate(updatedRequest);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'outline';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'answered': return 'default';
      case 'pending': return 'secondary';
      case 'closed': return 'outline';
      default: return 'outline';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Support Request #{request.id}
              </DialogTitle>
              <DialogDescription>
                Manage and respond to user support request
              </DialogDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={getPriorityColor(priority)}>
                {priority}
              </Badge>
              <Badge variant={getStatusColor(status)}>
                {status}
              </Badge>
            </div>
          </div>
        </DialogHeader>

        <Tabs defaultValue="details" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details">Request Details</TabsTrigger>
            <TabsTrigger value="response">Response</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-4">
            {/* User Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <User className="h-5 w-5" />
                  User Information
                </h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Name:</span>
                    <span className="text-sm">{request.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{request.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{request.createdAt}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Request Settings
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium">Priority</label>
                    <Select value={priority} onValueChange={(value: typeof priority) => handleUpdatePriority(value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Status</label>
                    <Select value={status} onValueChange={(value: typeof status) => handleUpdateStatus(value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="answered">Answered</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>

            {/* Request Content */}
            <div className="space-y-3">
              <h3 className="text-lg font-medium">Request Details</h3>
              <div className="space-y-2">
                <div>
                  <span className="text-sm font-medium">Subject:</span>
                  <p className="text-sm mt-1 font-medium">{request.subject}</p>
                </div>
                <div>
                  <span className="text-sm font-medium">Message:</span>
                  <div className="mt-1 p-3 bg-muted rounded-md">
                    <p className="text-sm whitespace-pre-wrap">{request.message}</p>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="response" className="space-y-4">
            <div className="space-y-4">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <Send className="h-5 w-5" />
                Response Management
              </h3>
              
              {request.response && (
                <div className="space-y-2">
                  <span className="text-sm font-medium">Previous Response:</span>
                  <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                    <p className="text-sm whitespace-pre-wrap">{request.response}</p>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium">Your Response:</label>
                <Textarea
                  value={response}
                  onChange={(e) => setResponse(e.target.value)}
                  placeholder="Type your response here..."
                  rows={8}
                />
              </div>

              <div className="flex gap-2">
                <Button 
                  onClick={handleSendResponse} 
                  disabled={isSending}
                  className="flex-1"
                >
                  <Send className="h-4 w-4 mr-2" />
                  {isSending ? 'Sending...' : 'Send Response'}
                </Button>
                <Button variant="outline" onClick={() => handleUpdateStatus('closed')}>
                  <Archive className="h-4 w-4 mr-2" />
                  Close Request
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            <div className="space-y-4">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Request History
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 border rounded-lg">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">Request Created</span>
                      <span className="text-xs text-muted-foreground">{request.createdAt}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      Support request was submitted by {request.name}
                    </p>
                  </div>
                </div>

                {request.status === 'answered' && (
                  <div className="flex items-start gap-3 p-3 border rounded-lg">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">Response Sent</span>
                        <span className="text-xs text-muted-foreground">Today</span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        Support team responded to the request
                      </p>
                    </div>
                  </div>
                )}

                {request.status === 'closed' && (
                  <div className="flex items-start gap-3 p-3 border rounded-lg">
                    <div className="w-2 h-2 bg-gray-500 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">Request Closed</span>
                        <span className="text-xs text-muted-foreground">Today</span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        Support request was marked as resolved
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}