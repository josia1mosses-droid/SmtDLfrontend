'use client';

import { useState, useEffect } from 'react';
import { PropertyCard } from '@/components/PropertyCardNext';
import { Header } from '@/components/HeaderNext';
import { AppSidebar } from '@/components/AppSidebarNext';
import dynamic from 'next/dynamic';
import { Suspense } from 'react';
const AIAssistant = dynamic(() => import('@/components/AIAssistant'), {
  ssr: false,
});
import { PropertyRecommendations } from '@/components/PropertyRecommendations';
import { fetchProperties } from '@/data/properties';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Building2, TrendingUp, Users, Star, Search, Filter, Map, List, Grid, Heart, Share2, Phone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from '@/hooks/useTranslation';
import Link from 'next/link';

export default function Home() {
  const { toast } = useToast();
  const { t, language } = useTranslation();
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [properties, setProperties] = useState<any[]>([]);
  const [loadingProperties, setLoadingProperties] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoadingProperties(true);
      const props = await fetchProperties();
      if (typeof window !== 'undefined') {
        try { console.debug('[Home] fetched props type:', Array.isArray(props) ? 'array' : typeof props, props); } catch (e) {}
      }
      const normalized = Array.isArray(props) ? props : (props && (props as any).results && Array.isArray((props as any).results) ? (props as any).results : []);
  if (mounted) setProperties(normalized || []);
      setLoadingProperties(false);
    })();
    return () => { mounted = false };
  }, []);

  const featuredProperties = properties.filter((p: any) => p.featured).slice(0, 3);

  useEffect(() => {
    setMounted(true);
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Prevent hydration mismatch by not rendering until mounted
  if (!mounted) {
    return (
      <div className="min-h-screen bg-background">
        <div className="animate-pulse">
          <div className="h-16 bg-muted border-b"></div>
          <div className="flex">
            <div className="w-64 h-screen bg-muted border-r"></div>
            <main className="flex-1">
              <div className="h-96 bg-gradient-to-br from-primary/10 to-accent/10"></div>
              <div className="container mx-auto px-4 py-16">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                  <div className="h-16 bg-muted rounded"></div>
                  <div className="h-16 bg-muted rounded"></div>
                  <div className="h-16 bg-muted rounded"></div>
                  <div className="h-16 bg-muted rounded"></div>
                </div>
              </div>
            </main>
          </div>
        </div>
      </div>
    );
  }

  const handleLike = (propertyId: string) => {
    toast({
      title: t('properties.propertySaved'),
      description: t('properties.addToFavorites'),
    });
  };

  const handleShare = (propertyId: string) => {
    toast({
      title: "Link copied",
      description: "Property link has been copied to clipboard",
    });
  };

  const handleContact = (agentPhone: string) => {
    toast({
      title: t('agents.contactInitiated'),
      description: `Calling ${agentPhone}...`,
    });
  };

  return (
    <div key={language} className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <AppSidebar />
        <main className="flex-1">
          {/* Hero Section */}
          <section className="bg-gradient-to-br from-primary/10 to-accent/10 py-20">
            <div className="container mx-auto px-4">
              <div className="max-w-4xl mx-auto text-center">
                <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  {t('hero.title')}
                </h1>
                <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                  {t('hero.subtitle')}
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link href="/properties">
                    <Button size="lg" className="gap-2">
                      <Building2 className="h-5 w-5" />
                      {t('hero.browseProperties')}
                    </Button>
                  </Link>
                  <Link href="/contact">
                    <Button variant="outline" size="lg">
                      {t('hero.contactUs')}
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* Stats Section */}
          <section className="py-16 bg-card/50">
            <div className="container mx-auto px-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                <div className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-primary mb-2">
                    {properties.length}+
                  </div>
                  <div className="text-muted-foreground">{t('stats.properties')}</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-primary mb-2">
                    10+
                  </div>
                  <div className="text-muted-foreground">{t('stats.cities')}</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-primary mb-2">
                    500+
                  </div>
                  <div className="text-muted-foreground">{t('stats.agents')}</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-primary mb-2">
                    50K+
                  </div>
                  <div className="text-muted-foreground">{t('stats.happyCustomers')}</div>
                </div>
              </div>
            </div>
          </section>

          {/* AI Recommendations */}
          <section className="py-16">
            <div className="container mx-auto px-4">
              <PropertyRecommendations
                recommendationType="personalized"
                maxResults={4}
                showReasoning={true}
              />
            </div>
          </section>

          {/* Featured Properties */}
          <section className="py-20">
            <div className="container mx-auto px-4">
              <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold mb-4">{t('featured.title')}</h2>
                <p className="text-lg text-muted-foreground">
                  {t('featured.subtitle')}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                {featuredProperties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    viewMode="grid"
                    onLike={() => handleLike(property.id.toString())}
                    onShare={() => handleShare(property.id.toString())}
                    onContact={() => handleContact(property.agent.phone)}
                  />
                ))}
              </div>

              <div className="text-center">
                <Link href="/properties">
                  <Button size="lg" variant="outline">
                    {t('featured.viewAll')}
                  </Button>
                </Link>
              </div>
            </div>
          </section>

          {/* Features Section */}
          <section className="py-20 bg-card/50">
            <div className="container mx-auto px-4">
              <div className="max-w-4xl mx-auto">
                <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">{t('whyChoose.title')}</h2>
                <div className="grid md:grid-cols-3 gap-8">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Star className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold mb-3">{t('whyChoose.premiumProperties.title')}</h3>
                    <p className="text-muted-foreground">
                      {t('whyChoose.premiumProperties.description')}
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Users className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold mb-3">{t('whyChoose.verifiedAgents.title')}</h3>
                    <p className="text-muted-foreground">
                      {t('whyChoose.verifiedAgents.description')}
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <TrendingUp className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold mb-3">{t('whyChoose.marketInsights.title')}</h3>
                    <p className="text-muted-foreground">
                      {t('whyChoose.marketInsights.description')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section className="py-20">
            <div className="container mx-auto px-4 text-center">
              <div className="max-w-2xl mx-auto">
                <h2 className="text-3xl md:text-4xl font-bold mb-6">
                  {t('cta.title')}
                </h2>
                <p className="text-lg text-muted-foreground mb-8">
                  {t('cta.subtitle')}
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link href="/properties">
                    <Button size="lg" className="gap-2">
                      <Building2 className="h-5 w-5" />
                      {t('cta.startSearching')}
                    </Button>
                  </Link>
                  <Link href="/signup">
                    <Button variant="outline" size="lg">
                      {t('cta.createAccount')}
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* AI Assistant (lazy-loaded) */}
      <Suspense>
        <AIAssistant isMobile={isMobile} />
      </Suspense>
    </div>
  );
}