'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  MessageSquare, 
  User2, 
  Clock, 
  Tag,
  AlertTriangle,
  Send
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow, format } from 'date-fns';

interface Reply {
  id: string;
  message: string;
  user: {
    username: string;
    email: string;
  };
  is_admin_reply: boolean;
  created_at: string;
}

interface TicketDetail {
  id: string;
  ticket_number: string;
  title: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string;
  user: {
    username: string;
    email: string;
  };
  created_at: string;
  updated_at: string;
  replies: Reply[];
}

interface TicketDetailsProps {
  ticketId: string;
  onClose: () => void;
}

export function TicketDetails({ ticketId, onClose }: TicketDetailsProps) {
  const { toast } = useToast();
  const [ticket, setTicket] = useState<TicketDetail | null>(null);
  const [reply, setReply] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchTicketDetails();
  }, [ticketId]);

  const fetchTicketDetails = async () => {
    try {
      const response = await fetch(`/api/support/tickets/${ticketId}/`);
      const data = await response.json();
      setTicket(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load ticket details",
        variant: "destructive",
      });
    }
  };

  const handleReply = async () => {
    if (!reply.trim()) return;

    setIsSubmitting(true);
    try {
      await fetch(`/api/support/tickets/${ticketId}/reply/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: reply }),
      });
      
      setReply('');
      await fetchTicketDetails();
      
      toast({
        title: "Success",
        description: "Reply sent successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send reply",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'default';
      case 'in_progress': return 'secondary';
      case 'resolved': return 'outline';
      case 'closed': return 'secondary';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'default';
      case 'medium': return 'secondary';
      case 'high': return 'destructive';
      case 'urgent': return 'destructive';
      default: return 'default';
    }
  };

  if (!ticket) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-muted-foreground mb-1">
                Ticket #{ticket.ticket_number}
              </div>
              <CardTitle>{ticket.title}</CardTitle>
            </div>
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {/* Ticket Info */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <div className="text-sm font-medium text-muted-foreground mb-1">Status</div>
                <Badge variant={getStatusColor(ticket.status)}>
                  {ticket.status.replace('_', ' ')}
                </Badge>
              </div>
              <div>
                <div className="text-sm font-medium text-muted-foreground mb-1">Priority</div>
                <Badge variant={getPriorityColor(ticket.priority)}>
                  {ticket.priority}
                </Badge>
              </div>
              <div>
                <div className="text-sm font-medium text-muted-foreground mb-1">Category</div>
                <div className="flex items-center gap-1">
                  <Tag className="h-4 w-4" />
                  {ticket.category}
                </div>
              </div>
              <div>
                <div className="text-sm font-medium text-muted-foreground mb-1">Submitted</div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {format(new Date(ticket.created_at), 'PPp')}
                </div>
              </div>
            </div>

            {/* User Info */}
            <div className="flex items-center gap-2 py-2 px-3 bg-muted rounded-md">
              <User2 className="h-4 w-4" />
              <div>
                <span className="font-medium">{ticket.user.username}</span>
                <span className="text-muted-foreground"> • </span>
                <span className="text-muted-foreground">{ticket.user.email}</span>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <div className="font-medium">Description</div>
              <div className="text-muted-foreground whitespace-pre-wrap">
                {ticket.description}
              </div>
            </div>

            {/* Replies */}
            <div className="space-y-4 mt-6">
              <div className="font-medium">Conversation</div>
              {ticket.replies.map((reply, index) => (
                <div
                  key={reply.id}
                  className={`flex gap-4 ${reply.is_admin_reply ? 'flex-row-reverse' : ''}`}
                >
                  <div className="flex-shrink-0">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <User2 className="h-4 w-4" />
                    </div>
                  </div>
                  <div className={`flex-1 space-y-1 ${reply.is_admin_reply ? 'text-right' : ''}`}>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium">{reply.user.username}</span>
                      <span className="text-muted-foreground">
                        {formatDistanceToNow(new Date(reply.created_at), { addSuffix: true })}
                      </span>
                    </div>
                    <div className={`rounded-lg p-3 inline-block max-w-[80%] ${
                      reply.is_admin_reply
                        ? 'bg-primary text-primary-foreground ml-auto'
                        : 'bg-muted'
                    }`}>
                      {reply.message}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
        {ticket.status !== 'closed' && (
          <CardFooter className="flex gap-4">
            <div className="flex-1">
              <Textarea
                placeholder="Type your reply..."
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                className="min-h-[100px]"
              />
            </div>
            <Button
              className="flex-shrink-0"
              onClick={handleReply}
              disabled={isSubmitting || !reply.trim()}
            >
              <Send className="h-4 w-4 mr-2" />
              Send Reply
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}