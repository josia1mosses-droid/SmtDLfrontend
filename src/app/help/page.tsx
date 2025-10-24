'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { 
  HelpCircle, 
  Search, 
  MessageSquare, 
  Phone, 
  Mail,
  Book,
  Video,
  FileText,
  Users,
  Shield,
  Home,
  DollarSign,
  Camera,
  MapPin,
  Star,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface FAQ {
  id: number;
  question: string;
  answer: string;
  category: string;
}

interface HelpArticle {
  id: number;
  title: string;
  description: string;
  category: string;
  icon: any;
  link: string;
}

const faqs: FAQ[] = [
  {
    id: 1,
    question: "How do I list a property on SmartDalaliTZ?",
    answer: "To list a property, you need to have an agent account. Once logged in, go to 'Properties' > 'Add Property' and fill in all the required details including photos, price, location, and property features. Your listing will be reviewed and published within 24 hours.",
    category: "Listing"
  },
  {
    id: 2,
    question: "What are the requirements to become an agent?",
    answer: "To become an agent on SmartDalaliTZ, you need to be a registered real estate agent in Tanzania, have a valid business license, and provide proof of identity and professional qualifications. You can apply by creating an account and submitting your documents for verification.",
    category: "Account"
  },
  {
    id: 3,
    question: "How do I contact a property agent?",
    answer: "You can contact agents through multiple channels: use the messaging system on our platform, call them directly using the provided phone number, or send an email. All agents are verified and responsive to inquiries.",
    category: "Communication"
  },
  {
    id: 4,
    question: "What payment methods are accepted?",
    answer: "We accept various payment methods including bank transfers, mobile money (M-Pesa, Tigo Pesa, Airtel Money), and credit/debit cards for premium services. All transactions are secure and processed through our trusted payment partners.",
    category: "Payments"
  },
  {
    id: 5,
    question: "How do I report a fraudulent listing?",
    answer: "If you suspect a listing is fraudulent, click the 'Report' button on the property page and provide details about your concern. Our team will investigate within 24 hours and take appropriate action. You can also email us at support@smartdalali.tz.",
    category: "Safety"
  },
  {
    id: 6,
    question: "Can I edit my property listing after publishing?",
    answer: "Yes, you can edit your property listing at any time. Go to 'My Properties', select the property you want to edit, and make the necessary changes. Updates will be reflected immediately on the platform.",
    category: "Listing"
  }
];

const helpArticles: HelpArticle[] = [
  {
    id: 1,
    title: "Getting Started Guide",
    description: "Learn the basics of using SmartDalaliTZ platform",
    category: "Getting Started",
    icon: Book,
    link: "#"
  },
  {
    id: 2,
    title: "Agent Dashboard Tutorial",
    description: "Complete guide to using the agent dashboard",
    category: "For Agents",
    icon: Video,
    link: "#"
  },
  {
    id: 3,
    title: "Property Photography Tips",
    description: "Best practices for taking property photos",
    category: "Listing",
    icon: Camera,
    link: "#"
  },
  {
    id: 4,
    title: "Pricing Your Property",
    description: "How to determine the right price for your property",
    category: "Pricing",
    icon: DollarSign,
    link: "#"
  },
  {
    id: 5,
    title: "Safety Guidelines",
    description: "Important safety tips for buyers and sellers",
    category: "Safety",
    icon: Shield,
    link: "#"
  },
  {
    id: 6,
    title: "Neighborhood Guides",
    description: "Detailed information about Tanzanian neighborhoods",
    category: "Location",
    icon: MapPin,
    link: "#"
  }
];

export default function HelpPage() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const categories = ['all', 'Getting Started', 'Listing', 'Account', 'Communication', 'Payments', 'Safety'];

  const filteredFAQs = faqs.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredArticles = helpArticles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         article.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || article.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Message Sent",
        description: "We'll get back to you within 24 hours",
      });
      
      setContactForm({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4 flex items-center justify-center gap-3">
              <HelpCircle className="h-10 w-10" />
              Help Center
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Find answers to common questions, learn how to use SmartDalaliTZ, and get support from our team
            </p>
          </div>

          {/* Search */}
          <Card className="mb-8">
            <CardContent className="p-6">
              <div className="relative max-w-2xl mx-auto">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search for help articles, FAQs, and topics..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 h-12 text-lg"
                />
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-6 text-center">
                <MessageSquare className="h-8 w-8 mx-auto mb-2 text-primary" />
                <h3 className="font-medium">Live Chat</h3>
                <p className="text-sm text-muted-foreground">Chat with support</p>
              </CardContent>
            </Card>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-6 text-center">
                <Phone className="h-8 w-8 mx-auto mb-2 text-primary" />
                <h3 className="font-medium">Call Us</h3>
                <p className="text-sm text-muted-foreground">+255 22 123 456</p>
              </CardContent>
            </Card>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-6 text-center">
                <Mail className="h-8 w-8 mx-auto mb-2 text-primary" />
                <h3 className="font-medium">Email</h3>
                <p className="text-sm text-muted-foreground">support@smartdalali.tz</p>
              </CardContent>
            </Card>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-6 text-center">
                <Video className="h-8 w-8 mx-auto mb-2 text-primary" />
                <h3 className="font-medium">Video Tutorials</h3>
                <p className="text-sm text-muted-foreground">Watch guides</p>
              </CardContent>
            </Card>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2 mb-8 justify-center">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? 'default' : 'outline'}
                onClick={() => setSelectedCategory(category)}
                className="rounded-full"
              >
                {category}
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Help Articles */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Book className="h-5 w-5" />
                    Help Articles
                  </CardTitle>
                  <CardDescription>
                    In-depth guides and tutorials
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {filteredArticles.map((article) => {
                      const Icon = article.icon;
                      return (
                        <div
                          key={article.id}
                          className="flex items-start gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                        >
                          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                            <Icon className="h-5 w-5 text-primary" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-medium">{article.title}</h3>
                              <Badge variant="secondary" className="text-xs">
                                {article.category}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {article.description}
                            </p>
                            <Button variant="ghost" size="sm" className="p-0 h-auto text-primary">
                              Read more <ChevronRight className="h-3 w-3 ml-1" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* FAQs */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <HelpCircle className="h-5 w-5" />
                    Frequently Asked Questions
                  </CardTitle>
                  <CardDescription>
                    Quick answers to common questions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="space-y-2">
                    {filteredFAQs.map((faq) => (
                      <AccordionItem key={faq.id} value={`faq-${faq.id}`} className="border rounded-lg px-4">
                        <AccordionTrigger className="hover:no-underline">
                          <div className="flex items-center gap-2 text-left">
                            <span className="font-medium">{faq.question}</span>
                            <Badge variant="outline" className="text-xs">
                              {faq.category}
                            </Badge>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="text-muted-foreground">
                          {faq.answer}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            </div>

            {/* Contact Support */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    Contact Support
                  </CardTitle>
                  <CardDescription>
                    Can't find what you're looking for? Get in touch with our team
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div>
                      <label htmlFor="name" className="text-sm font-medium">
                        Name *
                      </label>
                      <Input
                        id="name"
                        value={contactForm.name}
                        onChange={(e) => setContactForm(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Your name"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="text-sm font-medium">
                        Email *
                      </label>
                      <Input
                        id="email"
                        type="email"
                        value={contactForm.email}
                        onChange={(e) => setContactForm(prev => ({ ...prev, email: e.target.value }))}
                        placeholder="your@email.com"
                      />
                    </div>
                    <div>
                      <label htmlFor="subject" className="text-sm font-medium">
                        Subject
                      </label>
                      <Input
                        id="subject"
                        value={contactForm.subject}
                        onChange={(e) => setContactForm(prev => ({ ...prev, subject: e.target.value }))}
                        placeholder="How can we help?"
                      />
                    </div>
                    <div>
                      <label htmlFor="message" className="text-sm font-medium">
                        Message *
                      </label>
                      <textarea
                        id="message"
                        value={contactForm.message}
                        onChange={(e) => setContactForm(prev => ({ ...prev, message: e.target.value }))}
                        placeholder="Describe your issue or question..."
                        className="w-full p-3 border border-input bg-background rounded-md resize-none"
                        rows={4}
                      />
                    </div>
                    <Button type="submit" className="w-full">
                      Send Message
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Contact Info */}
              <Card>
                <CardHeader>
                  <CardTitle>Other Ways to Reach Us</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Phone</p>
                      <p className="text-sm text-muted-foreground">+255 22 123 456</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Email</p>
                      <p className="text-sm text-muted-foreground">support@smartdalali.tz</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Office</p>
                      <p className="text-sm text-muted-foreground">
                        Dar es Salaam, Tanzania<br />
                        Mon-Fri: 9AM-6PM
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}