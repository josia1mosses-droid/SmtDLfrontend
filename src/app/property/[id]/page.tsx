'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import dynamic from 'next/dynamic';
import { Suspense } from 'react';
const AIAssistant = dynamic(() => import('@/components/AIAssistant'), { ssr: false });
import { PropertyRecommendations } from '@/components/PropertyRecommendations';
import { fetchProperty } from '@/data/properties';
import { ChevronLeft, Heart, Share2, Printer, Flag, MapPin } from 'lucide-react';
import { toast } from 'sonner';

export default function PropertyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [property, setProperty] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const rawId = params?.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;
    if (!id) {
      setLoading(false);
      return;
    }

    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const p = await fetchProperty(String(id));
        if (mounted) setProperty(p ?? null);
      } catch (err) {
        // keep null
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [params?.id]);

  const handleFavorite = () => {
    setIsFavorite((v) => !v);
    toast.success(isFavorite ? 'Removed from favorites' : 'Saved to favorites');
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: property?.title ?? 'Property',
          text: property?.description ?? '',
          url: typeof window !== 'undefined' ? window.location.href : ''
        });
      } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(typeof window !== 'undefined' ? window.location.href : '');
        toast.success('Link copied to clipboard');
      }
    } catch (e) {
      // ignore
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold">Property not found</h2>
          <p className="text-muted-foreground mt-2">This property could not be loaded.</p>
          <div className="mt-4">
            <Button variant="ghost" onClick={() => router.back()}>
              Go back
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <Button variant="ghost" onClick={() => router.back()}>
          <ChevronLeft className="h-4 w-4" /> Back
        </Button>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleFavorite}>
            <Heart className="h-4 w-4 mr-2" /> {isFavorite ? 'Saved' : 'Save'}
          </Button>
          <Button variant="outline" size="sm" onClick={handleShare}>
            <Share2 className="h-4 w-4 mr-2" /> Share
          </Button>
          <Button variant="outline" size="sm">
            <Printer className="h-4 w-4 mr-2" /> Print
          </Button>
          <Button variant="outline" size="sm">
            <Flag className="h-4 w-4 mr-2" /> Report
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="aspect-video bg-slate-100 rounded-lg overflow-hidden">
            <img
              src={property.images?.[0] ?? property.image ?? '/api/placeholder/800/600'}
              alt={property.title}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{property.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 text-muted-foreground mb-3">
                <MapPin className="h-4 w-4" />
                <div>{property.location}</div>
              </div>
              <div className="text-2xl font-bold mb-2">{property.price ?? ''}</div>
              <p className="text-muted-foreground">{property.description}</p>
            </CardContent>
          </Card>

          <PropertyRecommendations currentProperty={property} maxResults={3} />
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Agent</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="font-semibold">{property.agent?.name ?? 'Agent'}</div>
              <div className="text-sm text-muted-foreground">{property.agent?.phone}</div>
            </CardContent>
          </Card>

          <Suspense>
            <AIAssistant
              isMobile={false}
              propertyId={property.id}
              propertyType={property.type}
              location={property.location}
              price={property.price}
            />
          </Suspense>
        </div>
      </div>
    </div>
  );
}