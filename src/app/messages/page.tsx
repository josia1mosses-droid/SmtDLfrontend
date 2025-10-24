'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  MessageSquare, 
  Search, 
  Send, 
  Phone, 
  Mail, 
  MapPin,
  Clock,
  User,
  Building2,
  Check,
  CheckCheck
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface Message {
  id: number;
  senderId: number;
  senderName: string;
  senderEmail: string;
  senderPhone?: string;
  recipientId: number;
  propertyId?: number;
  propertyTitle?: string;
  subject: string;
  content: string;
  timestamp: string;
  isRead: boolean;
  isFromAgent: boolean;
}

interface Conversation {
  id: number;
  participant: {
    id: number;
    name: string;
    email: string;
    phone?: string;
    role: string;
  };
  property?: {
    id: number;
    title: string;
  };
  lastMessage: {
    content: string;
    timestamp: string;
    isRead: boolean;
    isFromCurrentUser: boolean;
  };
  unreadCount: number;
}

export default function Messages() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchConversations();
    }
  }, [user]);

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation.id);
    }
  }, [selectedConversation]);

  const fetchConversations = async () => {
    try {
      setIsLoading(true);
      // Mock data for now
      const mockConversations: Conversation[] = [
        {
          id: 1,
          participant: {
            id: 2,
            name: 'Agent Smith',
            email: 'agent@smartdalali.tz',
            phone: '+255 712 345 678',
            role: 'agent'
          },
          property: {
            id: 1,
            title: 'Modern 3 Bedroom Apartment in Masaki'
          },
          lastMessage: {
            content: 'The property is still available for viewing. Would you like to schedule a visit?',
            timestamp: '2024-01-20T10:30:00Z',
            isRead: false,
            isFromCurrentUser: false
          },
          unreadCount: 2
        },
        {
          id: 2,
          participant: {
            id: 3,
            name: 'John Doe',
            email: 'user@smartdalali.tz',
            phone: '+255 713 456 789',
            role: 'user'
          },
          property: {
            id: 2,
            title: 'Luxury Villa with Ocean View'
          },
          lastMessage: {
            content: 'Thank you for the information. I will visit this weekend.',
            timestamp: '2024-01-19T15:45:00Z',
            isRead: true,
            isFromCurrentUser: false
          },
          unreadCount: 0
        },
        {
          id: 3,
          participant: {
            id: 4,
            name: 'Jane Wilson',
            email: 'agent2@smartdalali.tz',
            phone: '+255 714 567 890',
            role: 'agent'
          },
          lastMessage: {
            content: 'Is the price negotiable?',
            timestamp: '2024-01-18T09:20:00Z',
            isRead: true,
            isFromCurrentUser: true
          },
          unreadCount: 0
        }
      ];
      setConversations(mockConversations);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch conversations",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMessages = async (conversationId: number) => {
    try {
      // Mock data for now
      const mockMessages: Message[] = [
        {
          id: 1,
          senderId: 2,
          senderName: 'Agent Smith',
          senderEmail: 'agent@smartdalali.tz',
          recipientId: user?.id || 1,
          propertyId: 1,
          propertyTitle: 'Modern 3 Bedroom Apartment in Masaki',
          subject: 'Property Inquiry',
          content: 'Hi! I saw your inquiry about the apartment in Masaki. The property is still available.',
          timestamp: '2024-01-20T09:00:00Z',
          isRead: true,
          isFromAgent: true
        },
        {
          id: 2,
          senderId: user?.id || 1,
          senderName: user?.name || 'You',
          senderEmail: user?.email || '',
          recipientId: 2,
          propertyId: 1,
          propertyTitle: 'Modern 3 Bedroom Apartment in Masaki',
          subject: 'Property Inquiry',
          content: 'Great! Can you tell me more about the neighborhood?',
          timestamp: '2024-01-20T09:30:00Z',
          isRead: true,
          isFromAgent: false
        },
        {
          id: 3,
          senderId: 2,
          senderName: 'Agent Smith',
          senderEmail: 'agent@smartdalali.tz',
          recipientId: user?.id || 1,
          propertyId: 1,
          propertyTitle: 'Modern 3 Bedroom Apartment in Masaki',
          subject: 'Property Inquiry',
          content: 'The property is still available for viewing. Would you like to schedule a visit?',
          timestamp: '2024-01-20T10:30:00Z',
          isRead: false,
          isFromAgent: true
        }
      ];
      setMessages(mockMessages);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch messages",
        variant: "destructive",
      });
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      const newMsg: Message = {
        id: messages.length + 1,
        senderId: user?.id || 1,
        senderName: user?.name || 'You',
        senderEmail: user?.email || '',
        recipientId: selectedConversation.participant.id,
        propertyId: selectedConversation.property?.id,
        propertyTitle: selectedConversation.property?.title,
        subject: 'Property Inquiry',
        content: newMessage,
        timestamp: new Date().toISOString(),
        isRead: false,
        isFromAgent: user?.role === 'agent'
      };

      setMessages([...messages, newMsg]);
      setNewMessage('');

      // Update conversation
      setConversations(conversations.map(conv => 
        conv.id === selectedConversation.id
          ? {
              ...conv,
              lastMessage: {
                content: newMessage,
                timestamp: new Date().toISOString(),
                isRead: false,
                isFromCurrentUser: true
              }
            }
          : conv
      ));

      toast({
        title: "Message sent",
        description: "Your message has been sent successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    }
  };

  const filteredConversations = conversations.filter(conv =>
    conv.participant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    conv.property?.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Please Login</h1>
          <p className="text-muted-foreground">You need to be logged in to view messages.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
              <MessageSquare className="h-8 w-8" />
              Messages
            </h1>
            <p className="text-muted-foreground">
              Communicate with agents and potential buyers
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Conversations List */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>Conversations</CardTitle>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search conversations..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[600px]">
                  <div className="space-y-1 p-4">
                    {filteredConversations.map((conversation) => (
                      <div
                        key={conversation.id}
                        onClick={() => setSelectedConversation(conversation)}
                        className={`p-3 rounded-lg cursor-pointer transition-colors ${
                          selectedConversation?.id === conversation.id
                            ? 'bg-primary/10 border border-primary/20'
                            : 'hover:bg-muted'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                              <User className="h-4 w-4" />
                            </div>
                            <div>
                              <h3 className="font-medium text-sm">{conversation.participant.name}</h3>
                              <p className="text-xs text-muted-foreground">
                                {conversation.participant.role}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">
                              {formatTimestamp(conversation.lastMessage.timestamp)}
                            </p>
                            {conversation.unreadCount > 0 && (
                              <Badge variant="destructive" className="mt-1 text-xs">
                                {conversation.unreadCount}
                              </Badge>
                            )}
                          </div>
                        </div>
                        {conversation.property && (
                          <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                            <Building2 className="h-3 w-3" />
                            {conversation.property.title}
                          </p>
                        )}
                        <p className="text-sm truncate">
                          {conversation.lastMessage.content}
                        </p>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Message View */}
            <Card className="lg:col-span-2">
              {selectedConversation ? (
                <>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                          <User className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="font-medium">{selectedConversation.participant.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {selectedConversation.participant.email}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Phone className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <Mail className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    {selectedConversation.property && (
                      <div className="mt-2 p-2 bg-muted rounded-lg">
                        <p className="text-sm font-medium flex items-center gap-1">
                          <Building2 className="h-4 w-4" />
                          {selectedConversation.property.title}
                        </p>
                      </div>
                    )}
                  </CardHeader>
                  <CardContent className="p-0">
                    <ScrollArea className="h-[400px] p-4">
                      <div className="space-y-4">
                        {messages.map((message) => (
                          <div
                            key={message.id}
                            className={`flex ${
                              message.senderId === user?.id ? 'justify-end' : 'justify-start'
                            }`}
                          >
                            <div
                              className={`max-w-[70%] p-3 rounded-lg ${
                                message.senderId === user?.id
                                  ? 'bg-primary text-primary-foreground'
                                  : 'bg-muted'
                              }`}
                            >
                              <p className="text-sm">{message.content}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <p className="text-xs opacity-70">
                                  {formatTimestamp(message.timestamp)}
                                </p>
                                {message.senderId === user?.id && (
                                  message.isRead ? (
                                    <CheckCheck className="h-3 w-3" />
                                  ) : (
                                    <Check className="h-3 w-3" />
                                  )
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                    <div className="p-4 border-t">
                      <div className="flex gap-2">
                        <Input
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          placeholder="Type your message..."
                          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        />
                        <Button onClick={handleSendMessage}>
                          <Send className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </>
              ) : (
                <CardContent className="flex items-center justify-center h-[600px]">
                  <div className="text-center">
                    <MessageSquare className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">Select a conversation</h3>
                    <p className="text-muted-foreground">
                      Choose a conversation from the list to start messaging
                    </p>
                  </div>
                </CardContent>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}