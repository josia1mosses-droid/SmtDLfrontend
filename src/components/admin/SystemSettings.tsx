'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Building2,
  Phone,
  Globe,
  Mail,
  MapPin,
  Save,
  Plus,
  Trash2,
  Image as ImageIcon,
  Settings as SettingsIcon
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface CompanySettings {
  id?: number;
  title: string;
  about: string;
  email: string;
  location: string;
  logo: string | null;
}

interface Phone {
  id?: number;
  phone: string;
  company?: number;
}

interface SocialMedia {
  id?: number;
  account_name: string;
  account_link: string;
  company?: number;
}

interface SiteSettings {
  [key: string]: string;
}

export function SystemSettings() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [company, setCompany] = useState<CompanySettings>({
    title: '',
    about: '',
    email: '',
    location: '',
    logo: null
  });
  const [phones, setPhones] = useState<Phone[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialMedia[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({});
  const [logoFile, setLogoFile] = useState<File | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setIsLoading(true);
      
      // Fetch company info
      const companyRes = await fetch('/api/settings/company/');
      const companyData = await companyRes.json();
      setCompany(companyData);

      // Fetch phone numbers
      const phonesRes = await fetch('/api/settings/phones/');
      const phonesData = await phonesRes.json();
      setPhones(phonesData);

      // Fetch social media links
      const socialRes = await fetch('/api/settings/social-media/');
      const socialData = await socialRes.json();
      setSocialLinks(socialData);

      // Fetch site settings
      const settingsRes = await fetch('/api/settings/site-settings/all_settings/');
      const settingsData = await settingsRes.json();
      setSiteSettings(settingsData);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load settings",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const saveCompanySettings = async () => {
    try {
      const formData = new FormData();
      Object.entries(company).forEach(([key, value]) => {
        if (value !== null) {
          formData.append(key, value);
        }
      });
      
      if (logoFile) {
        formData.append('logo', logoFile);
      }

      await fetch('/api/settings/company/', {
        method: company.id ? 'PUT' : 'POST',
        body: formData
      });

      toast({
        title: "Success",
        description: "Company settings saved successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save company settings",
        variant: "destructive",
      });
    }
  };

  const savePhones = async () => {
    try {
      await Promise.all(phones.map(phone => 
        fetch(`/api/settings/phones/${phone.id || ''}`, {
          method: phone.id ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(phone)
        })
      ));

      toast({
        title: "Success",
        description: "Phone numbers saved successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save phone numbers",
        variant: "destructive",
      });
    }
  };

  const saveSocialLinks = async () => {
    try {
      await Promise.all(socialLinks.map(link => 
        fetch(`/api/settings/social-media/${link.id || ''}`, {
          method: link.id ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(link)
        })
      ));

      toast({
        title: "Success",
        description: "Social media links saved successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save social media links",
        variant: "destructive",
      });
    }
  };

  const saveSiteSettings = async () => {
    try {
      await fetch('/api/settings/site-settings/bulk_update/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(siteSettings)
      });

      toast({
        title: "Success",
        description: "Site settings saved successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save site settings",
        variant: "destructive",
      });
    }
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setLogoFile(e.target.files[0]);
    }
  };

  const addPhone = () => {
    setPhones([...phones, { phone: '' }]);
  };

  const removePhone = (index: number) => {
    setPhones(phones.filter((_, i) => i !== index));
  };

  const addSocialLink = () => {
    setSocialLinks([...socialLinks, { account_name: '', account_link: '' }]);
  };

  const removeSocialLink = (index: number) => {
    setSocialLinks(socialLinks.filter((_, i) => i !== index));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="company" className="space-y-6">
        <TabsList>
          <TabsTrigger value="company">Company Info</TabsTrigger>
          <TabsTrigger value="contact">Contact Details</TabsTrigger>
          <TabsTrigger value="site">Site Settings</TabsTrigger>
        </TabsList>

        {/* Company Information */}
        <TabsContent value="company">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Company Information
              </CardTitle>
              <CardDescription>
                Manage your company details and branding
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label htmlFor="logo">Company Logo</Label>
                  <div className="flex items-center gap-4">
                    {company.logo && (
                      <img
                        src={company.logo}
                        alt="Company Logo"
                        className="h-16 w-16 object-contain rounded-md"
                      />
                    )}
                    <Input
                      id="logo"
                      type="file"
                      accept="image/*"
                      onChange={handleLogoChange}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="title">Company Name</Label>
                  <Input
                    id="title"
                    value={company.title}
                    onChange={(e) => setCompany({ ...company, title: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="about">About Company</Label>
                  <Textarea
                    id="about"
                    value={company.about}
                    onChange={(e) => setCompany({ ...company, about: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={company.email}
                    onChange={(e) => setCompany({ ...company, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={company.location}
                    onChange={(e) => setCompany({ ...company, location: e.target.value })}
                  />
                </div>
              </div>
              <Button onClick={saveCompanySettings} className="mt-6">
                <Save className="h-4 w-4 mr-2" />
                Save Company Information
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Contact Information */}
        <TabsContent value="contact">
          <div className="grid gap-6">
            {/* Phone Numbers */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  Phone Numbers
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {phones.map((phone, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input
                      value={phone.phone}
                      onChange={(e) => {
                        const newPhones = [...phones];
                        newPhones[index].phone = e.target.value;
                        setPhones(newPhones);
                      }}
                      placeholder="Phone number"
                    />
                    <Button
                      variant="destructive"
                      size="icon"
                      onClick={() => removePhone(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <div className="flex justify-between">
                  <Button variant="outline" onClick={addPhone}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Phone
                  </Button>
                  <Button onClick={savePhones}>
                    <Save className="h-4 w-4 mr-2" />
                    Save Phone Numbers
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Social Media Links */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Social Media Links
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {socialLinks.map((link, index) => (
                  <div key={index} className="grid gap-2">
                    <div className="flex items-center gap-2">
                      <Input
                        value={link.account_name}
                        onChange={(e) => {
                          const newLinks = [...socialLinks];
                          newLinks[index].account_name = e.target.value;
                          setSocialLinks(newLinks);
                        }}
                        placeholder="Platform name"
                      />
                      <Input
                        value={link.account_link}
                        onChange={(e) => {
                          const newLinks = [...socialLinks];
                          newLinks[index].account_link = e.target.value;
                          setSocialLinks(newLinks);
                        }}
                        placeholder="Profile URL"
                      />
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => removeSocialLink(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                <div className="flex justify-between">
                  <Button variant="outline" onClick={addSocialLink}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Social Link
                  </Button>
                  <Button onClick={saveSocialLinks}>
                    <Save className="h-4 w-4 mr-2" />
                    Save Social Links
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Site Settings */}
        <TabsContent value="site">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <SettingsIcon className="h-5 w-5" />
                Site Settings
              </CardTitle>
              <CardDescription>
                Configure global site settings and features
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Enable Chat Support</Label>
                    <div className="text-sm text-muted-foreground">
                      Allow users to access chat support feature
                    </div>
                  </div>
                  <Switch
                    checked={siteSettings.enableChat === 'true'}
                    onCheckedChange={(checked) =>
                      setSiteSettings({
                        ...siteSettings,
                        enableChat: checked.toString()
                      })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Enable Property Reviews</Label>
                    <div className="text-sm text-muted-foreground">
                      Allow users to leave reviews on properties
                    </div>
                  </div>
                  <Switch
                    checked={siteSettings.enableReviews === 'true'}
                    onCheckedChange={(checked) =>
                      setSiteSettings({
                        ...siteSettings,
                        enableReviews: checked.toString()
                      })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Maintenance Mode</Label>
                    <div className="text-sm text-muted-foreground">
                      Put the site in maintenance mode
                    </div>
                  </div>
                  <Switch
                    checked={siteSettings.maintenanceMode === 'true'}
                    onCheckedChange={(checked) =>
                      setSiteSettings({
                        ...siteSettings,
                        maintenanceMode: checked.toString()
                      })
                    }
                  />
                </div>
              </div>
              <Button onClick={saveSiteSettings} className="mt-6">
                <Save className="h-4 w-4 mr-2" />
                Save Site Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}