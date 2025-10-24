'use client';

import Link from 'next/link';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  HelpCircle, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  MessageSquare,
  Book,
  Video,
  FileText,
  Users,
  TrendingUp,
  BarChart3,
  Settings,
  Save,
  X,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import ContactRequestDialog from '@/components/admin/ContactRequestDialog';

interface FAQ {
  id: number;
  question: string;
  answer: string;
  category: string;
  isActive: boolean;
  views: number;
  helpful: number;
  notHelpful: number;
  createdAt: string;
}

interface HelpArticle {
  id: number;
  title: string;
  description: string;
  content: string;
  category: string;
  icon: string;
  link: string;
  isActive: boolean;
  views: number;
  readTime: number;
  createdAt: string;
}

interface Tutorial {
  id: number;
  title: string;
  description: string;
  videoUrl: string;
  duration: string;
  category: string;
  isActive: boolean;
  views: number;
  createdAt: string;
}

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

export default function HelpCenterManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('faqs');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  // Data states
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [articles, setArticles] = useState<HelpArticle[]>([]);
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [contactRequests, setContactRequests] = useState<ContactRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Dialog states
  const [isFAQDialogOpen, setIsFAQDialogOpen] = useState(false);
  const [isArticleDialogOpen, setIsArticleDialogOpen] = useState(false);
  const [isTutorialDialogOpen, setIsTutorialDialogOpen] = useState(false);
  const [isContactDialogOpen, setIsContactDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [selectedRequest, setSelectedRequest] = useState<ContactRequest | null>(null);

  // Form states
  const [faqForm, setFaqForm] = useState({ question: '', answer: '', category: 'Getting Started' });
  const [articleForm, setArticleForm] = useState({ 
    title: '', 
    description: '', 
    content: '', 
    category: 'Getting Started',
    icon: 'Book',
    link: ''
  });
  const [tutorialForm, setTutorialForm] = useState({ 
    title: '', 
    description: '', 
    videoUrl: '', 
    category: 'Getting Started',
    duration: ''
  });

  const categories = ['all', 'Getting Started', 'Listing', 'Account', 'Communication', 'Payments', 'Safety', 'For Agents', 'Pricing', 'Location'];

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchHelpCenterData();
    }
  }, [user]);

  const fetchHelpCenterData = async () => {
    try {
      setIsLoading(true);
      
      // Mock data for FAQs
      const mockFAQs: FAQ[] = [
        {
          id: 1,
          question: "How do I list a property on SmartDalaliTZ?",
          answer: "To list a property, you need to have an agent account. Once logged in, go to 'Properties' > 'Add Property' and fill in all the required details including photos, price, location, and property features.",
          category: "Listing",
          isActive: true,
          views: 245,
          helpful: 89,
          notHelpful: 12,
          createdAt: "2024-01-15"
        },
        {
          id: 2,
          question: "What are the requirements to become an agent?",
          answer: "To become an agent on SmartDalaliTZ, you need to be a registered real estate agent in Tanzania, have a valid business license, and provide proof of identity and professional qualifications.",
          category: "Account",
          isActive: true,
          views: 189,
          helpful: 76,
          notHelpful: 8,
          createdAt: "2024-01-16"
        }
      ];

      // Mock data for articles
      const mockArticles: HelpArticle[] = [
        {
          id: 1,
          title: "Getting Started Guide",
          description: "Learn the basics of using SmartDalaliTZ platform",
          content: "Complete guide content here...",
          category: "Getting Started",
          icon: "Book",
          link: "/help/getting-started",
          isActive: true,
          views: 542,
          readTime: 5,
          createdAt: "2024-01-15"
        }
      ];

      // Mock data for tutorials
      const mockTutorials: Tutorial[] = [
        {
          id: 1,
          title: "Agent Dashboard Tutorial",
          description: "Complete guide to using the agent dashboard",
          videoUrl: "https://example.com/video1",
          duration: "10:30",
          category: "For Agents",
          isActive: true,
          views: 128,
          createdAt: "2024-01-17"
        }
      ];

      // Mock data for contact requests
      const mockContactRequests: ContactRequest[] = [
        {
          id: 1,
          name: "John Doe",
          email: "john@example.com",
          subject: "Property listing issue",
          message: "I'm having trouble uploading photos for my property listing.",
          status: "pending",
          priority: "medium",
          createdAt: "2024-01-20"
        }
      ];

      setFaqs(mockFAQs);
      setArticles(mockArticles);
      setTutorials(mockTutorials);
      setContactRequests(mockContactRequests);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch help center data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveFAQ = async () => {
    try {
      if (editingItem) {
        setFaqs(faqs.map(faq => 
          faq.id === editingItem.id 
            ? { ...faq, ...faqForm }
            : faq
        ));
        toast({ title: "Success", description: "FAQ updated successfully" });
      } else {
        const newFAQ: FAQ = {
          id: Date.now(),
          ...faqForm,
          isActive: true,
          views: 0,
          helpful: 0,
          notHelpful: 0,
          createdAt: new Date().toISOString().split('T')[0]
        };
        setFaqs([...faqs, newFAQ]);
        toast({ title: "Success", description: "FAQ created successfully" });
      }
      
      setIsFAQDialogOpen(false);
      setFaqForm({ question: '', answer: '', category: 'Getting Started' });
      setEditingItem(null);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save FAQ",
        variant: "destructive",
      });
    }
  };

  const handleSaveArticle = async () => {
    try {
      if (editingItem) {
        setArticles(articles.map(article => 
          article.id === editingItem.id 
            ? { ...article, ...articleForm }
            : article
        ));
        toast({ title: "Success", description: "Article updated successfully" });
      } else {
        const newArticle: HelpArticle = {
          id: Date.now(),
          ...articleForm,
          isActive: true,
          views: 0,
          readTime: Math.ceil(articleForm.content.length / 200),
          createdAt: new Date().toISOString().split('T')[0]
        };
        setArticles([...articles, newArticle]);
        toast({ title: "Success", description: "Article created successfully" });
      }
      
      setIsArticleDialogOpen(false);
      setArticleForm({ title: '', description: '', content: '', category: 'Getting Started', icon: 'Book', link: '' });
      setEditingItem(null);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save article",
        variant: "destructive",
      });
    }
  };

  const handleDeleteItem = async (type: string, id: number) => {
    try {
      if (type === 'faq') {
        setFaqs(faqs.filter(faq => faq.id !== id));
      } else if (type === 'article') {
        setArticles(articles.filter(article => article.id !== id));
      } else if (type === 'tutorial') {
        setTutorials(tutorials.filter(tutorial => tutorial.id !== id));
      }
      
      toast({ title: "Success", description: `${type} deleted successfully` });
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to delete ${type}`,
        variant: "destructive",
      });
    }
  };

  const handleToggleStatus = async (type: string, id: number) => {
    try {
      if (type === 'faq') {
        setFaqs(faqs.map(faq => 
          faq.id === id ? { ...faq, isActive: !faq.isActive } : faq
        ));
      } else if (type === 'article') {
        setArticles(articles.map(article => 
          article.id === id ? { ...article, isActive: !article.isActive } : article
        ));
      } else if (type === 'tutorial') {
        setTutorials(tutorials.map(tutorial => 
          tutorial.id === id ? { ...tutorial, isActive: !tutorial.isActive } : tutorial
        ));
      }
      
      toast({ title: "Success", description: "Status updated successfully" });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update status",
        variant: "destructive",
      });
    }
  };

  const filteredFAQs = faqs.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredArticles = articles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         article.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || article.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleUpdateContactRequest = (updatedRequest: ContactRequest) => {
    setContactRequests(contactRequests.map(req => 
      req.id === updatedRequest.id ? updatedRequest : req
    ));
  };

  const handleViewContactRequest = (request: ContactRequest) => {
    setSelectedRequest(request);
    setIsContactDialogOpen(true);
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

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
                <HelpCircle className="h-8 w-8" />
                Help Center Management
              </h1>
              <p className="text-muted-foreground">
                Manage FAQs, help articles, tutorials, and support requests
              </p>
            </div>
            <div className="flex gap-2">
              <Link href="/admin/help-center/analytics">
                <Button variant="outline">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Analytics
                </Button>
              </Link>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total FAQs</CardTitle>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{faqs.length}</div>
                <p className="text-xs text-muted-foreground">
                  {faqs.filter(f => f.isActive).length} active
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Help Articles</CardTitle>
                <Book className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{articles.length}</div>
                <p className="text-xs text-muted-foreground">
                  {articles.filter(a => a.isActive).length} published
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tutorials</CardTitle>
                <Video className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{tutorials.length}</div>
                <p className="text-xs text-muted-foreground">
                  {tutorials.filter(t => t.isActive).length} published
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{contactRequests.filter(r => r.status === 'pending').length}</div>
                <p className="text-xs text-muted-foreground">
                  Need response
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Search and Filter */}
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search help center content..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
          </Card>

          {/* Main Content */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="faqs">FAQs</TabsTrigger>
              <TabsTrigger value="articles">Articles</TabsTrigger>
              <TabsTrigger value="tutorials">Tutorials</TabsTrigger>
              <TabsTrigger value="requests">Contact Requests</TabsTrigger>
            </TabsList>

            {/* FAQs Tab */}
            <TabsContent value="faqs" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle>Frequently Asked Questions</CardTitle>
                      <CardDescription>Manage FAQ content and categories</CardDescription>
                    </div>
                    <Dialog open={isFAQDialogOpen} onOpenChange={setIsFAQDialogOpen}>
                      <DialogTrigger asChild>
                        <Button onClick={() => { setEditingItem(null); setFaqForm({ question: '', answer: '', category: 'Getting Started' }); }}>
                          <Plus className="h-4 w-4 mr-2" />
                          Add FAQ
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>{editingItem ? 'Edit FAQ' : 'Add New FAQ'}</DialogTitle>
                          <DialogDescription>
                            Create or edit a frequently asked question
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <label className="text-sm font-medium">Question</label>
                            <Input
                              value={faqForm.question}
                              onChange={(e) => setFaqForm(prev => ({ ...prev, question: e.target.value }))}
                              placeholder="Enter the question..."
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium">Answer</label>
                            <Textarea
                              value={faqForm.answer}
                              onChange={(e) => setFaqForm(prev => ({ ...prev, answer: e.target.value }))}
                              placeholder="Enter the answer..."
                              rows={4}
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium">Category</label>
                            <Select value={faqForm.category} onValueChange={(value) => setFaqForm(prev => ({ ...prev, category: value }))}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {categories.filter(c => c !== 'all').map((category) => (
                                  <SelectItem key={category} value={category}>
                                    {category}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setIsFAQDialogOpen(false)}>
                            Cancel
                          </Button>
                          <Button onClick={handleSaveFAQ}>
                            <Save className="h-4 w-4 mr-2" />
                            Save FAQ
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Question</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Views</TableHead>
                        <TableHead>Helpful</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredFAQs.map((faq) => (
                        <TableRow key={faq.id}>
                          <TableCell>
                            <div className="max-w-md">
                              <p className="font-medium truncate">{faq.question}</p>
                              <p className="text-sm text-muted-foreground truncate">{faq.answer}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{faq.category}</Badge>
                          </TableCell>
                          <TableCell>{faq.views}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span className="text-green-600">+{faq.helpful}</span>
                              <span className="text-red-600">-{faq.notHelpful}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={faq.isActive ? "default" : "secondary"}>
                              {faq.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <Edit className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => {
                                  setEditingItem(faq);
                                  setFaqForm({ question: faq.question, answer: faq.answer, category: faq.category });
                                  setIsFAQDialogOpen(true);
                                }}>
                                  <Edit className="h-4 w-4 mr-2" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleToggleStatus('faq', faq.id)}>
                                  {faq.isActive ? 'Deactivate' : 'Activate'}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  onClick={() => handleDeleteItem('faq', faq.id)}
                                  className="text-red-600"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Articles Tab */}
            <TabsContent value="articles" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle>Help Articles</CardTitle>
                      <CardDescription>Manage in-depth guides and documentation</CardDescription>
                    </div>
                    <Dialog open={isArticleDialogOpen} onOpenChange={setIsArticleDialogOpen}>
                      <DialogTrigger asChild>
                        <Button onClick={() => { setEditingItem(null); setArticleForm({ title: '', description: '', content: '', category: 'Getting Started', icon: 'Book', link: '' }); }}>
                          <Plus className="h-4 w-4 mr-2" />
                          Add Article
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>{editingItem ? 'Edit Article' : 'Add New Article'}</DialogTitle>
                          <DialogDescription>
                            Create or edit a help article with rich content
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="text-sm font-medium">Title</label>
                              <Input
                                value={articleForm.title}
                                onChange={(e) => setArticleForm(prev => ({ ...prev, title: e.target.value }))}
                                placeholder="Article title..."
                              />
                            </div>
                            <div>
                              <label className="text-sm font-medium">Category</label>
                              <Select value={articleForm.category} onValueChange={(value) => setArticleForm(prev => ({ ...prev, category: value }))}>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {categories.filter(c => c !== 'all').map((category) => (
                                    <SelectItem key={category} value={category}>
                                      {category}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div>
                            <label className="text-sm font-medium">Description</label>
                            <Input
                              value={articleForm.description}
                              onChange={(e) => setArticleForm(prev => ({ ...prev, description: e.target.value }))}
                              placeholder="Brief description..."
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium">Content</label>
                            <Textarea
                              value={articleForm.content}
                              onChange={(e) => setArticleForm(prev => ({ ...prev, content: e.target.value }))}
                              placeholder="Full article content..."
                              rows={10}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="text-sm font-medium">Icon</label>
                              <Select value={articleForm.icon} onValueChange={(value) => setArticleForm(prev => ({ ...prev, icon: value }))}>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Book">Book</SelectItem>
                                  <SelectItem value="Video">Video</SelectItem>
                                  <SelectItem value="FileText">File</SelectItem>
                                  <SelectItem value="Camera">Camera</SelectItem>
                                  <SelectItem value="DollarSign">Dollar</SelectItem>
                                  <SelectItem value="Shield">Shield</SelectItem>
                                  <SelectItem value="MapPin">Map</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <label className="text-sm font-medium">Link</label>
                              <Input
                                value={articleForm.link}
                                onChange={(e) => setArticleForm(prev => ({ ...prev, link: e.target.value }))}
                                placeholder="/help/article-url"
                              />
                            </div>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setIsArticleDialogOpen(false)}>
                            Cancel
                          </Button>
                          <Button onClick={handleSaveArticle}>
                            <Save className="h-4 w-4 mr-2" />
                            Save Article
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {filteredArticles.map((article) => (
                      <div key={article.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                            <Book className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-medium">{article.title}</h3>
                            <p className="text-sm text-muted-foreground">{article.description}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline">{article.category}</Badge>
                              <span className="text-xs text-muted-foreground">{article.readTime} min read</span>
                              <span className="text-xs text-muted-foreground">{article.views} views</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={article.isActive ? "default" : "secondary"}>
                            {article.isActive ? "Published" : "Draft"}
                          </Badge>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <Edit className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => {
                                setEditingItem(article);
                                setArticleForm({ 
                                  title: article.title, 
                                  description: article.description, 
                                  content: article.content, 
                                  category: article.category, 
                                  icon: article.icon, 
                                  link: article.link 
                                });
                                setIsArticleDialogOpen(true);
                              }}>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleToggleStatus('article', article.id)}>
                                {article.isActive ? 'Unpublish' : 'Publish'}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                onClick={() => handleDeleteItem('article', article.id)}
                                className="text-red-600"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Tutorials Tab */}
            <TabsContent value="tutorials" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle>Video Tutorials</CardTitle>
                      <CardDescription>Manage video tutorials and guides</CardDescription>
                    </div>
                    <Dialog open={isTutorialDialogOpen} onOpenChange={setIsTutorialDialogOpen}>
                      <DialogTrigger asChild>
                        <Button onClick={() => { setEditingItem(null); setTutorialForm({ title: '', description: '', videoUrl: '', category: 'Getting Started', duration: '' }); }}>
                          <Plus className="h-4 w-4 mr-2" />
                          Add Tutorial
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>{editingItem ? 'Edit Tutorial' : 'Add New Tutorial'}</DialogTitle>
                          <DialogDescription>
                            Add or edit a video tutorial
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <label className="text-sm font-medium">Title</label>
                            <Input
                              value={tutorialForm.title}
                              onChange={(e) => setTutorialForm(prev => ({ ...prev, title: e.target.value }))}
                              placeholder="Tutorial title..."
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium">Description</label>
                            <Textarea
                              value={tutorialForm.description}
                              onChange={(e) => setTutorialForm(prev => ({ ...prev, description: e.target.value }))}
                              placeholder="Tutorial description..."
                              rows={3}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="text-sm font-medium">Video URL</label>
                              <Input
                                value={tutorialForm.videoUrl}
                                onChange={(e) => setTutorialForm(prev => ({ ...prev, videoUrl: e.target.value }))}
                                placeholder="https://example.com/video"
                              />
                            </div>
                            <div>
                              <label className="text-sm font-medium">Duration</label>
                              <Input
                                value={tutorialForm.duration}
                                onChange={(e) => setTutorialForm(prev => ({ ...prev, duration: e.target.value }))}
                                placeholder="10:30"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="text-sm font-medium">Category</label>
                            <Select value={tutorialForm.category} onValueChange={(value) => setTutorialForm(prev => ({ ...prev, category: value }))}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {categories.filter(c => c !== 'all').map((category) => (
                                  <SelectItem key={category} value={category}>
                                    {category}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setIsTutorialDialogOpen(false)}>
                            Cancel
                          </Button>
                          <Button onClick={() => {
                            // Handle save tutorial
                            setIsTutorialDialogOpen(false);
                          }}>
                            <Save className="h-4 w-4 mr-2" />
                            Save Tutorial
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {tutorials.map((tutorial) => (
                      <div key={tutorial.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                            <Video className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-medium">{tutorial.title}</h3>
                            <p className="text-sm text-muted-foreground">{tutorial.description}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline">{tutorial.category}</Badge>
                              <span className="text-xs text-muted-foreground">{tutorial.duration}</span>
                              <span className="text-xs text-muted-foreground">{tutorial.views} views</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={tutorial.isActive ? "default" : "secondary"}>
                            {tutorial.isActive ? "Published" : "Draft"}
                          </Badge>
                          <Button variant="ghost" size="sm">
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Contact Requests Tab */}
            <TabsContent value="requests" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Contact Requests</CardTitle>
                  <CardDescription>Manage and respond to user support requests</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Subject</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {contactRequests.map((request) => (
                        <TableRow key={request.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{request.name}</div>
                              <div className="text-sm text-muted-foreground">{request.email}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="max-w-md">
                              <p className="truncate">{request.subject}</p>
                              <p className="text-sm text-muted-foreground truncate">{request.message}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={
                              request.priority === 'high' ? 'destructive' : 
                              request.priority === 'medium' ? 'default' : 'secondary'
                            }>
                              {request.priority}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={
                              request.status === 'answered' ? 'default' : 
                              request.status === 'pending' ? 'secondary' : 'outline'
                            }>
                              {request.status}
                            </Badge>
                          </TableCell>
                          <TableCell>{request.createdAt}</TableCell>
                          <TableCell className="text-right">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleViewContactRequest(request)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Contact Request Dialog */}
      <ContactRequestDialog
        request={selectedRequest}
        isOpen={isContactDialogOpen}
        onClose={() => setIsContactDialogOpen(false)}
        onUpdate={handleUpdateContactRequest}
      />
    </div>
  );
}