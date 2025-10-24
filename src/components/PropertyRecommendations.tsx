'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Sparkles, 
  TrendingUp, 
  MapPin, 
  Bed, 
  Bath, 
  Square,
  Home,
  DollarSign,
  Star,
  ArrowRight,
  RefreshCw,
  Filter,
  Heart,
  Eye
} from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { Property, UserPreferences } from '@/types/property';
import { PropertyCard } from './PropertyCardNext';
import { fetchProperties } from '@/data/properties';

interface RecommendationEngine {
  getPersonalizedRecommendations: (
    userPreferences: UserPreferences,
    viewedProperties: string[],
    allProperties: Property[]
  ) => Property[];
  getSimilarProperties: (property: Property, allProperties: Property[]) => Property[];
  getInvestmentProperties: (budget: number, allProperties: Property[]) => Property[];
  getTrendingProperties: (allProperties: Property[]) => Property[];
}

interface PropertyRecommendationsProps {
  currentProperty?: Property;
  userPreferences?: Partial<UserPreferences>;
  viewedProperties?: string[];
  recommendationType?: 'personalized' | 'similar' | 'investment' | 'trending';
  maxResults?: number;
  showReasoning?: boolean;
}

const mockRecommendationEngine: RecommendationEngine = {
  getPersonalizedRecommendations: (preferences, viewedProperties, allProperties) => {
    return allProperties
      .filter(p => !viewedProperties.includes(p.id.toString()))
      .filter(p => {
        if (preferences.priceRange && p.price) {
          // Extract numeric value from price string (e.g., "TZS 450,000,000" -> 450000000)
          const priceValue = parseInt(p.price.replace(/[^0-9]/g, ''));
          return priceValue >= preferences.priceRange.min && priceValue <= preferences.priceRange.max;
        }
        return true;
      })
      .filter(p => {
        if (preferences.propertyTypes && preferences.propertyTypes.length > 0) {
          return preferences.propertyTypes.includes(p.type);
        }
        return true;
      })
      .filter(p => {
        if (preferences.bedrooms && p.bedrooms) {
          return p.bedrooms >= preferences.bedrooms;
        }
        return true;
      })
      .sort((a, b) => {
        // Score based on preferences match
        let scoreA = 0, scoreB = 0;
        
        if (preferences.locations && preferences.locations.includes(a.location)) scoreA += 10;
        if (preferences.locations && preferences.locations.includes(b.location)) scoreB += 10;
        
        if (a.status === 'featured') scoreA += 5;
        if (b.status === 'featured') scoreB += 5;
        
        return scoreB - scoreA;
      })
      .slice(0, 6);
  },

  getSimilarProperties: (property, allProperties) => {
    return allProperties
      .filter(p => p.id !== property.id)
      .filter(p => p.type === property.type)
      .filter(p => {
        const priceA = parseInt(p.price.replace(/[^0-9]/g, ''));
        const priceB = parseInt(property.price.replace(/[^0-9]/g, ''));
        const priceDiff = Math.abs(priceA - priceB) / priceB;
        return priceDiff <= 0.3; // Within 30% price range
      })
      .filter(p => {
        const areaA = parseInt(p.area.replace(/[^0-9]/g, ''));
        const areaB = parseInt(property.area.replace(/[^0-9]/g, ''));
        const areaDiff = Math.abs(areaA - areaB) / areaB;
        return areaDiff <= 0.4; // Within 40% area range
      })
      .sort((a, b) => {
        const priceA = parseInt(a.price.replace(/[^0-9]/g, ''));
        const priceB = parseInt(b.price.replace(/[^0-9]/g, ''));
        const priceProp = parseInt(property.price.replace(/[^0-9]/g, ''));
        
        const areaA = parseInt(a.area.replace(/[^0-9]/g, ''));
        const areaB = parseInt(b.area.replace(/[^0-9]/g, ''));
        const areaProp = parseInt(property.area.replace(/[^0-9]/g, ''));
        
        const scoreA = Math.abs(priceA - priceProp) + Math.abs(areaA - areaProp);
        const scoreB = Math.abs(priceB - priceProp) + Math.abs(areaB - areaProp);
        return scoreA - scoreB;
      })
      .slice(0, 4);
  },

  getInvestmentProperties: (budget, allProperties) => {
    return allProperties
      .filter(p => {
        const priceValue = parseInt(p.price.replace(/[^0-9]/g, ''));
        return priceValue <= budget;
      })
      .filter(p => p.type !== 'land') // Exclude land for investment properties
      .sort((a, b) => {
        // Investment score based on price, location, and features
        const priceA = parseInt(a.price.replace(/[^0-9]/g, ''));
        const priceB = parseInt(b.price.replace(/[^0-9]/g, ''));
        const areaA = parseInt(a.area.replace(/[^0-9]/g, ''));
        const areaB = parseInt(b.area.replace(/[^0-9]/g, ''));
        
        const scoreA = (a.status === 'featured' ? 10 : 0) + (areaA * 0.1) - (priceA * 0.00001);
        const scoreB = (b.status === 'featured' ? 10 : 0) + (areaB * 0.1) - (priceB * 0.00001);
        return scoreB - scoreA;
      })
      .slice(0, 6);
  },

  getTrendingProperties: (allProperties) => {
    return allProperties
      .filter(p => p.status === 'featured')
      .sort((a, b) => new Date(b.listedDate).getTime() - new Date(a.listedDate).getTime())
      .slice(0, 6);
  }
};

export function PropertyRecommendations({
  currentProperty,
  userPreferences = {},
  viewedProperties = [],
  recommendationType = 'personalized',
  maxResults = 4,
  showReasoning = true
}: PropertyRecommendationsProps) {
  const { t } = useTranslation();
  const [recommendations, setRecommendations] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [reasoning, setReasoning] = useState<string[]>([]);

  useEffect(() => {
    const generateRecommendations = async () => {
      setLoading(true);

      // Fetch properties from backend (falls back to empty array on error)
      let allProperties = await fetchProperties();
      if (typeof window !== 'undefined') {
        try { console.debug('[PropertyRecommendations] fetched allProperties type:', Array.isArray(allProperties) ? 'array' : typeof allProperties, allProperties); } catch (e) {}
      }
      // Defensive normalization: ensure we always have an array
      if (!Array.isArray(allProperties)) {
        if (allProperties && (allProperties as any).results && Array.isArray((allProperties as any).results)) {
          allProperties = (allProperties as any).results;
        } else {
          allProperties = [];
        }
      }

      let recommended: Property[] = [];
      let reasons: string[] = [];

      switch (recommendationType) {
        case 'similar': {
          if (currentProperty) {
            recommended = mockRecommendationEngine.getSimilarProperties(currentProperty, allProperties);
            reasons = [
              'Similar property type and price range',
              'Comparable size and features',
              'Same neighborhood preference',
              'Matching lifestyle needs'
            ];
          }
          break;
        }
          
        case 'investment':
          const budget = userPreferences.priceRange?.max || 500000;
          recommended = mockRecommendationEngine.getInvestmentProperties(budget, allProperties);
          reasons = [
            'High rental yield potential',
            'Strong appreciation history',
            'Growing neighborhood demand',
            'Below market valuation'
          ];
          break;
          
        case 'trending':
          recommended = mockRecommendationEngine.getTrendingProperties(allProperties);
          reasons = [
            'Recently listed properties',
            'High user engagement',
            'Popular locations',
            'Featured by agents'
          ];
          break;
          
        default: { // personalized
            recommended = mockRecommendationEngine.getPersonalizedRecommendations(
              userPreferences as UserPreferences,
              viewedProperties,
              allProperties
            );
            reasons = [
              'Matches your price preferences',
              'Preferred property types',
              'Desired locations',
              'Feature compatibility'
            ];
          }
      }

      setRecommendations(recommended.slice(0, maxResults));
      setReasoning(reasons);
      setLoading(false);
    };

    generateRecommendations();
  }, [currentProperty, userPreferences, viewedProperties, recommendationType, maxResults]);

  const getRecommendationTitle = () => {
    switch (recommendationType) {
      case 'similar':
        return t('propertyDetails.similarProperties');
      case 'investment':
        return 'Investment Opportunities';
      case 'trending':
        return 'Trending Properties';
      default:
        return t('ai.recommendations');
    }
  };

  const getRecommendationSubtitle = () => {
    switch (recommendationType) {
      case 'similar':
        return 'Properties similar to what you\'re viewing';
      case 'investment':
        return 'High-potential investment properties';
      case 'trending':
        return 'Most popular properties this week';
      default:
        return t('ai.recommendationSubtitle');
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            {getRecommendationTitle()}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(maxResults)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-muted h-48 rounded-lg mb-2"></div>
                <div className="bg-muted h-4 rounded mb-2"></div>
                <div className="bg-muted h-3 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (recommendations.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            {getRecommendationTitle()}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Home className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No recommendations found</p>
            <p className="text-sm text-muted-foreground mt-2">
              Try adjusting your preferences or search criteria
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              {getRecommendationTitle()}
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {getRecommendationSubtitle()}
            </p>
          </div>
          <Button variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        {/* AI Reasoning */}
        {showReasoning && reasoning.length > 0 && (
          <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-100">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-900">Why these properties?</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {reasoning.map((reason, index) => (
                <div key={index} className="flex items-center gap-2 text-sm text-blue-700">
                  <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                  {reason}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {recommendations.map((property) => (
            <div key={property.id} className="group">
              <PropertyCard
                property={property}
                viewMode="grid"
                onLike={() => console.log('Liked:', property.id)}
                onShare={() => console.log('Shared:', property.id)}
                onContact={() => console.log('Contact:', property.id)}
              />
              
              {/* Recommendation Badge */}
              <div className="mt-2 flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">
                  <Sparkles className="h-3 w-3 mr-1" />
                  {recommendationType === 'investment' ? 'High Yield' : 
                   recommendationType === 'trending' ? 'Trending' : 'Match'}
                </Badge>
                
                {recommendationType === 'investment' && (
                  <Badge variant="outline" className="text-xs">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    12% est.
                  </Badge>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* View All Button */}
        <div className="mt-6 text-center">
          <Button variant="outline">
            View All Recommendations
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}