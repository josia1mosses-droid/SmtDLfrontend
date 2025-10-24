'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { 
  MessageCircle, 
  Send, 
  Bot, 
  User, 
  Sparkles,
  TrendingUp,
  MapPin,
  DollarSign,
  Home,
  Clock,
  X,
  Minimize2,
  Maximize2
} from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { toast } from 'sonner';

interface AIAssistantProps {
  propertyId?: string;
  propertyType?: string;
  location?: string;
  price?: number;
  isMobile?: boolean;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function AIAssistant({ 
  propertyId, 
  propertyType, 
  location, 
  price, 
  isMobile = false 
}: AIAssistantProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Use individual translation keys for suggested questions to keep translations flat
  const suggestedQuestions = [
    t('ai.suggestedQuestions.0') || "What is the neighborhood like?",
    t('ai.suggestedQuestions.1') || "Are there schools nearby?",
    t('ai.suggestedQuestions.2') || "Is this area good for families?",
    t('ai.suggestedQuestions.3') || "What about public transportation?"
  ];

  const propertySpecificQuestions = propertyId ? [
    "What are the best features of this property?",
    "How does the price compare to similar properties?",
    "What is the investment potential?",
    "Are there any upcoming developments in the area?"
  ] : [];

  const allQuestions = [...suggestedQuestions, ...propertySpecificQuestions];

  const generateAIResponse = async (userMessage: string): Promise<string> => {
    // Simulate AI processing time
    await new Promise(resolve => setTimeout(resolve, 1500));

    const lowerMessage = userMessage.toLowerCase();
    
    // Property-specific responses
    if (propertyId) {
      if (lowerMessage.includes('neighborhood') || lowerMessage.includes('area')) {
        return `This property is located in ${location || 'a prime area'}, known for its excellent security, proximity to amenities, and strong community atmosphere. The area features great schools, shopping centers, and recreational facilities within walking distance.`;
      }
      
      if (lowerMessage.includes('school') || lowerMessage.includes('education')) {
        return `There are several excellent educational institutions nearby, including international schools and local primary/secondary schools. Most are within 2-3 km radius, making it convenient for families with children.`;
      }
      
      if (lowerMessage.includes('family') || lowerMessage.includes('children')) {
        return `This area is highly family-friendly with numerous parks, playgrounds, and family-oriented amenities. The community is safe, and there are plenty of activities for children of all ages.`;
      }
      
      if (lowerMessage.includes('transport') || lowerMessage.includes('commute')) {
        return `Public transportation is excellent with multiple bus routes and nearby stations. The area is well-connected to the city center and major business districts. Commute times are typically 15-30 minutes to most destinations.`;
      }
      
      if (lowerMessage.includes('price') || lowerMessage.includes('value') || lowerMessage.includes('compare')) {
        return `Based on current market analysis, this property is competitively priced. Similar properties in the area range between ${price ? (price * 0.9).toLocaleString() : 'TZS 400,000'} and ${price ? (price * 1.1).toLocaleString() : 'TZS 500,000'}. The property offers good value for its features and location.`;
      }
      
      if (lowerMessage.includes('investment') || lowerMessage.includes('potential')) {
        return `This property shows strong investment potential with historical appreciation rates of 8-12% annually in this area. The rental yield is approximately 6-8%, making it attractive for both capital appreciation and rental income.`;
      }
      
      if (lowerMessage.includes('feature') || lowerMessage.includes('amenity')) {
        return `Key features include modern finishes, ample natural light, high-quality fixtures, and efficient layout. The property boasts premium amenities that enhance comfort and convenience.`;
      }
      
      if (lowerMessage.includes('development') || lowerMessage.includes('future')) {
        return `The area is experiencing significant development with new infrastructure projects, commercial centers, and residential complexes planned. This indicates strong future growth potential and increasing property values.`;
      }
    }

    // General real estate responses
    if (lowerMessage.includes('buy') || lowerMessage.includes('purchase')) {
      return "When buying property, consider factors like location, budget, future development plans, and your long-term goals. It's advisable to get a professional inspection and review all legal documents carefully.";
    }
    
    if (lowerMessage.includes('rent') || lowerMessage.includes('lease')) {
      return "For rental properties, focus on location convenience, lease terms, maintenance responsibilities, and rental market trends. A good rental property should offer positive cash flow and potential for appreciation.";
    }
    
    if (lowerMessage.includes('mortgage') || lowerMessage.includes('financing')) {
      return "Mortgage options vary based on your credit score, income, and down payment. Tanzanian banks offer various mortgage products with interest rates typically ranging from 15-18%. It's best to compare offers from multiple lenders.";
    }
    
    if (lowerMessage.includes('market') || lowerMessage.includes('trend')) {
      return "The Tanzanian property market is currently stable with moderate growth. Dar es Salaam remains the hottest market, followed by Arusha and Mwanza. Residential properties continue to show steady demand.";
    }

    // Default response
    return "I'm here to help you with your real estate questions. Feel free to ask about specific properties, market trends, investment advice, or any other real estate-related topics. For more detailed information, I recommend consulting with a qualified real estate agent.";
  };

  const handleSendMessage = async (message: string) => {
    if (!message.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const aiResponse = await generateAIResponse(message);
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      toast.error('Failed to get AI response. Please try again.');
    } finally {
      setIsTyping(false);
    }
  };

  const handleSuggestedQuestion = (question: string) => {
    handleSendMessage(question);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (!isOpen) {
    return (
      <div className={`fixed ${isMobile ? 'bottom-4 right-4' : 'bottom-6 right-6'} z-50`}>
        <Button
          onClick={() => setIsOpen(true)}
          size={isMobile ? "sm" : "lg"}
          className="relative bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover700 text-white shadow-lg rounded:to-purple--full"
        >
          <Bot className="h-4 w-4 mr-2" />
          {isMobile ? 'AI' : t('ai.assistant')}
          <Sparkles className="h-3 w-3 ml-1 animate-pulse" />
        </Button>
      </div>
    );
  }

  return (
    <div className={`fixed ${isMobile ? 'bottom-0 left-0 right-0' : 'bottom-6 right-6'} z-50 ${isMobile ? 'h-[100vh]' : 'h-[600px]'} w-full ${isMobile ? 'max-w-full' : 'max-w-md'}`}>
      <Card className="h-full flex flex-col shadow-2xl border-0">
        {/* Header */}
        <CardHeader className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-lg">{t('ai.assistant')}</CardTitle>
                <p className="text-xs opacity-90">Always here to help</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                className="text-white hover:bg-white/20 h-8 w-8 p-0"
                onClick={() => setIsMinimized(!isMinimized)}
              >
                {isMinimized ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-white hover:bg-white/20 h-8 w-8 p-0"
                onClick={() => setIsOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>

        {!isMinimized && (
          <>
            {/* Messages */}
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && (
                <div className="text-center py-8">
                  <Bot className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-semibold mb-2">How can I help you today?</h3>
                  <p className="text-sm text-muted-foreground mb-6">
                    Ask me about properties, neighborhoods, or real estate advice
                  </p>
                  
                  {/* Property Context */}
                  {propertyId && (
                    <div className="bg-muted/50 rounded-lg p-3 mb-4">
                      <p className="text-xs text-muted-foreground mb-1">Currently viewing:</p>
                      <p className="text-sm font-medium">{propertyType} in {location}</p>
                      {price && (
                        <p className="text-sm text-primary font-semibold">
                          TZS {price.toLocaleString()}
                        </p>
                      )}
                    </div>
                  )}
                  
                  {/* Suggested Questions */}
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground text-left">Suggested questions:</p>
                    <div className="grid grid-cols-1 gap-2">
                      {allQuestions.slice(0, isMobile ? 2 : 4).map((question, index) => (
                        <Button
                          key={index}
                          variant="outline"
                          size="sm"
                          className="text-left justify-start h-auto p-3 text-xs"
                          onClick={() => handleSuggestedQuestion(question)}
                        >
                          {question}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {message.role === 'assistant' && (
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                  )}
                  
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <p className={`text-xs mt-1 ${
                      message.role === 'user' 
                        ? 'text-primary-foreground/70' 
                        : 'text-muted-foreground'
                    }`}>
                      {formatTime(message.timestamp)}
                    </p>
                  </div>
                  
                  {message.role === 'user' && (
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="h-4 w-4 text-primary-foreground" />
                    </div>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex gap-3 justify-start">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                  <div className="bg-muted rounded-lg p-3">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>

            {/* Input */}
            <div className="p-4 border-t">
              <div className="flex gap-2">
                <Textarea
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder={t('ai.askAboutProperty') || "Ask about properties..."}
                  className="min-h-[40px] max-h-32 resize-none"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage(inputMessage);
                    }
                  }}
                />
                <Button
                  onClick={() => handleSendMessage(inputMessage)}
                  disabled={!inputMessage.trim() || isTyping}
                  size="sm"
                  className="px-3"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              
              {/* Quick Actions */}
              <div className="flex gap-2 mt-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={() => handleSendMessage("What are the market trends?")}
                >
                  <TrendingUp className="h-3 w-3 mr-1" />
                  Market Trends
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={() => handleSendMessage("What's my budget?")}
                >
                  <DollarSign className="h-3 w-3 mr-1" />
                  Budget Help
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={() => handleSendMessage("Best neighborhoods?")}
                >
                  <MapPin className="h-3 w-3 mr-1" />
                  Locations
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}