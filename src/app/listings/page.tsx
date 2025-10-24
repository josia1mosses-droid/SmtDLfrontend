'use client';

import { useState, useEffect } from 'react';
import { SimplePropertyCard } from '@/components/SimplePropertyCard';
import { Header } from '@/components/HeaderNext';
import { AppSidebar } from '@/components/AppSidebarNext';
import dynamic from 'next/dynamic';
import { Suspense } from 'react';
const PropertyMap = dynamic(() => import('@/components/PropertyMap').then(mod => mod.PropertyMap), { ssr: false });
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Search, Filter, Map, List, Grid, Plus, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { fetchProperties } from '@/data/properties';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

import { Property } from '@/types/property';

interface PropertyFilters {
  search: string;
  city: string;
  type: string;
  minPrice: string;
  maxPrice: string;
  bedrooms: string;
  propertyType: string;
}

export default function ListingsPage() {
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'map'>('grid');
  const [filters, setFilters] = useState<PropertyFilters>({
    search: '',
    city: '',
    type: '',
    minPrice: '',
    maxPrice: '',
    bedrooms: '',
    propertyType: '',
  });
  const [properties, setProperties] = useState<Property[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const { user } = useAuth();
  const { toast } = useToast();

  const cities = [
    'All Cities',
    'Dar es Salaam',
    'Arusha',
    'Mwanza',
    'Dodoma',
    'Zanzibar',
    'Mbeya',
    'Morogoro',
    'Tanga',
    'Kilimanjaro',
    'Iringa'
  ];

  const propertyTypes = [
    'All Types',
    'Apartment',
    'House',
    'Villa',
    'Land',
    'Commercial',
    'Office',
    'Studio',
    'Penthouse'
  ];

  useEffect(() => {
    loadProperties();
  }, []);

  useEffect(() => {
    filterProperties();
  }, [properties, filters]);

  // Load properties from the shared data helper. Named `loadProperties` to avoid
  // shadowing the imported `fetchProperties` helper.
  const loadProperties = async () => {
    try {
      setIsLoading(true);
      const props = await fetchProperties(); // imported helper
      if (Array.isArray(props)) {
        setProperties(props);
        setTotalCount(props.length || 0);
      } else {
        // If the helper returned undefined/null or a non-array, reset safely.
        setProperties([]);
        setTotalCount(0);
      }
    } catch (error) {
      console.error('Failed to fetch properties:', error);
      toast({
        title: "Error",
        description: "Failed to load properties",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filterProperties = () => {
    let filtered = properties;

    if (filters.search) {
      filtered = filtered.filter(p => 
        p.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        p.description.toLowerCase().includes(filters.search.toLowerCase()) ||
        p.location.toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    if (filters.city && filters.city !== 'All Cities') {
      filtered = filtered.filter(p => p.location.includes(filters.city));
    }

    if (filters.type && filters.type !== 'All Types') {
      filtered = filtered.filter(p => p.type === filters.type);
    }

    if (filters.propertyType && filters.propertyType !== 'All Types') {
      filtered = filtered.filter(p => p.type === filters.propertyType);
    }

    if (filters.minPrice) {
      filtered = filtered.filter(p => {
        const price = parseInt(p.price.replace(/[^0-9]/g, ''));
        return price >= parseInt(filters.minPrice);
      });
    }

    if (filters.maxPrice) {
      filtered = filtered.filter(p => {
        const price = parseInt(p.price.replace(/[^0-9]/g, ''));
        return price <= parseInt(filters.maxPrice);
      });
    }

    if (filters.bedrooms) {
      filtered = filtered.filter(p => p.bedrooms && p.bedrooms >= parseInt(filters.bedrooms));
    }

    setFilteredProperties(filtered);
  };

  const handleLike = (propertyId: string) => {
    toast({
      title: "Property saved",
      description: "Property has been added to your favorites",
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
      title: "Contact initiated",
      description: `Calling ${agentPhone}...`,
    });
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      city: '',
      type: '',
      minPrice: '',
      maxPrice: '',
      bedrooms: '',
      propertyType: '',
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex">
          <AppSidebar />
          <main className="flex-1 p-6">
            <div className="max-w-7xl mx-auto">
              <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin" />
                <span className="ml-2">Loading properties...</span>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <AppSidebar />
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
              <div>
                <h1 className="text-3xl font-bold mb-2">Property Listings</h1>
                <p className="text-muted-foreground">
                  {totalCount} properties available across Tanzania
                </p>
              </div>
              
              {user?.role === 'agent' && (
                <Link href="/properties/add">
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add Property
                  </Button>
                </Link>
              )}
            </div>

            {/* Search and Filter Section */}
            <div className="mb-8">
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    placeholder="Search properties, locations, keywords..."
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    className="pl-10"
                  />
                </div>
                <Button
                  variant="outline"
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center gap-2"
                >
                  <Filter className="h-4 w-4" />
                  Filters
                  {(filters.city || filters.type || filters.minPrice || filters.maxPrice || filters.bedrooms || filters.propertyType) && (
                    <Badge variant="secondary" className="ml-1">
                      Active
                    </Badge>
                  )}
                </Button>
                <div className="flex gap-2">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                  >
                    <Grid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'map' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('map')}
                  >
                    <Map className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Advanced Filters */}
              {showFilters && (
                <div className="bg-card p-6 rounded-lg border mb-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">City</label>
                      <Select value={filters.city} onValueChange={(value) => setFilters({ ...filters, city: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select city" />
                        </SelectTrigger>
                        <SelectContent>
                          {cities.map(city => (
                            <SelectItem key={city} value={city}>{city}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Listing Type</label>
                      <Select value={filters.type} onValueChange={(value) => setFilters({ ...filters, type: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">All Types</SelectItem>
                          <SelectItem value="sale">For Sale</SelectItem>
                          <SelectItem value="rent">For Rent</SelectItem>
                          <SelectItem value="land">Land</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Property Type</label>
                      <Select value={filters.propertyType} onValueChange={(value) => setFilters({ ...filters, propertyType: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select property type" />
                        </SelectTrigger>
                        <SelectContent>
                          {propertyTypes.map(type => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Min Price (TZS)</label>
                      <Input
                        type="number"
                        placeholder="Min price"
                        value={filters.minPrice}
                        onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Max Price (TZS)</label>
                      <Input
                        type="number"
                        placeholder="Max price"
                        value={filters.maxPrice}
                        onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Bedrooms</label>
                      <Select value={filters.bedrooms} onValueChange={(value) => setFilters({ ...filters, bedrooms: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Bedrooms" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">Any</SelectItem>
                          <SelectItem value="1">1+</SelectItem>
                          <SelectItem value="2">2+</SelectItem>
                          <SelectItem value="3">3+</SelectItem>
                          <SelectItem value="4">4+</SelectItem>
                          <SelectItem value="5">5+</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <Button variant="outline" onClick={resetFilters} className="mr-2">
                      Reset Filters
                    </Button>
                    <Button onClick={() => setShowFilters(false)}>
                      Apply Filters
                    </Button>
                  </div>
                </div>
              )}

              {/* Results Summary */}
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">
                  {filteredProperties.length} Properties Found
                </h2>
                <p className="text-muted-foreground">
                  {filters.city && filters.city !== 'All Cities' && `${filters.city} • `}
                  {filters.type && filters.type !== 'All Types' && `${filters.type} • `}
                  {filters.propertyType && filters.propertyType !== 'All Types' && `${filters.propertyType} • `}
                  {filters.bedrooms && `${filters.bedrooms}+ bedrooms • `}
                  TZS {filters.minPrice || '0'} - {filters.maxPrice || '∞'}
                </p>
              </div>
            </div>

            {/* Content Area */}
            {viewMode === 'map' ? (
              <Suspense>
                <PropertyMap properties={filteredProperties} />
              </Suspense>
            ) : (
              <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-6'}>
                {filteredProperties.map((property) => (
                  <SimplePropertyCard
                    key={property.id}
                    property={property}
                    viewMode={viewMode}
                    onLike={() => handleLike(property.id.toString())}
                    onShare={() => handleShare(property.id.toString())}
                    onContact={() => handleContact(property.agent.phone)}
                  />
                ))}
              </div>
            )}

            {filteredProperties.length === 0 && (
              <div className="text-center py-12">
                <div className="text-muted-foreground mb-4">
                  <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-medium mb-2">No properties found</h3>
                  <p>Try adjusting your filters or search terms</p>
                </div>
                <Button onClick={resetFilters}>Clear all filters</Button>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}