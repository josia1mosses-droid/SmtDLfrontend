import { useState, useEffect } from "react";
import { Search, TrendingUp, Shield, Zap, MapPin, Home as HomeIcon, DollarSign, Filter } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { PropertyCard } from "@/components/PropertyCard";
import { fetchProperties } from "@/data/properties";
import { useLanguage } from "@/contexts/LanguageContext";

const tanzanianCities = [
  "Dar es Salaam",
  "Arusha", 
  "Mwanza",
  "Dodoma",
  "Zanzibar",
  "Mbeya",
  "Morogoro",
  "Tanga",
  "Kilimanjaro",
  "Iringa"
];

const propertyTypes = [
  "All Types",
  "Apartment",
  "House", 
  "Villa",
  "Land",
  "Commercial",
  "Penthouse"
];

const priceRanges = [
  { label: "Any Price", min: 0, max: Infinity },
  { label: "Under 500K", min: 0, max: 500000 },
  { label: "500K - 1M", min: 500000, max: 1000000 },
  { label: "1M - 2M", min: 1000000, max: 2000000 },
  { label: "2M - 5M", min: 2000000, max: 5000000 },
  { label: "5M+", min: 5000000, max: Infinity }
];

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedType, setSelectedType] = useState("All Types");
  const [selectedPriceRange, setSelectedPriceRange] = useState(priceRanges[0]);
  const [selectedBedrooms, setSelectedBedrooms] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const { t } = useLanguage();

  const [properties, setProperties] = useState<any[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const loadProperties = async () => {
      try {
        const res = await fetchProperties();
        if (!mounted) return;

        // Directly use the property data from backend
        setProperties(res || []);
      } catch (e) {
        console.error('Error loading properties:', e);
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    loadProperties();

    return () => { mounted = false; };
  }, []);

  const filteredProperties = properties.filter((property) => {
    const matchesSearch = property.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         property.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         property.address.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCity = !selectedCity || property.city === selectedCity;
    const matchesType = selectedType === "All Types" || property.type === selectedType;
    const matchesPrice = Number(property.price) >= selectedPriceRange.min && Number(property.price) <= selectedPriceRange.max;
    const matchesBedrooms = !selectedBedrooms || 
                           (selectedBedrooms === "4+" && (property.bedroom || 0) >= 4) ||
                           (property.bedroom && property.bedroom.toString() === selectedBedrooms);

    return matchesSearch && matchesCity && matchesType && matchesPrice && matchesBedrooms;
  });

  const currentDate = new Date();
  const featuredProperties = filteredProperties
    .filter((p) => p.featured_until && new Date(p.featured_until) > currentDate)
    .slice(0, 6);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/5 py-20 md:py-32">
          <div className="container mx-auto px-4">
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-gray-200 rounded w-1/4 mx-auto"></div>
              <div className="h-12 bg-gray-200 rounded w-3/4 mx-auto"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2 mx-auto"></div>
              <div className="h-14 bg-gray-200 rounded w-full max-w-5xl mx-auto"></div>
            </div>
          </div>
        </section>
        <section className="py-8">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="rounded-lg overflow-hidden">
                    <div className="h-48 bg-gray-200"></div>
                    <div className="p-4 space-y-3">
                      <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-200 rounded"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section with Enhanced Search */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/5 py-20 md:py-32">
        <div className="container mx-auto px-4 text-center">
          <div className="flex justify-center mb-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
              <TrendingUp className="w-4 h-4" />
              <span>{t("app.tagline")}</span>
            </div>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 max-w-4xl mx-auto">
            {t("hero.title")}
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            {t("hero.subtitle")}
          </p>

          {/* Enhanced Search Section */}
          <div className="w-full max-w-5xl mx-auto">
            <div className="bg-card rounded-2xl shadow-lg border p-6">
              {/* Main Search Bar */}
              <div className="relative group mb-4">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground transition-colors group-focus-within:text-primary" />
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                  placeholder={t("search.placeholder")}
                  className="w-full h-14 pl-12 pr-4 text-base rounded-xl bg-background border-input shadow-sm
                             focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent
                             transition-all duration-300 placeholder:text-muted-foreground"
                />
              </div>

              {/* Filter Toggle */}
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="mb-4 gap-2"
              >
                <Filter className="w-4 h-4" />
                Advanced Filters
                {showFilters && <Badge variant="secondary">Active</Badge>}
              </Button>

              {/* Advanced Filters */}
              {showFilters && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">City</label>
                    <Select value={selectedCity} onValueChange={setSelectedCity}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select city" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Cities</SelectItem>
                        {tanzanianCities.map((city) => (
                          <SelectItem key={city} value={city}>{city}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Property Type</label>
                    <Select value={selectedType} onValueChange={setSelectedType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {propertyTypes.map((type) => (
                          <SelectItem key={type} value={type}>{type}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Price Range</label>
                    <Select value={selectedPriceRange.label} onValueChange={(value: string) => {
                      const range = priceRanges.find(r => r.label === value);
                      if (range) setSelectedPriceRange(range);
                    }}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select price range" />
                      </SelectTrigger>
                      <SelectContent>
                        {priceRanges.map((range) => (
                          <SelectItem key={range.label} value={range.label}>{range.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Bedrooms</label>
                    <Select value={selectedBedrooms} onValueChange={setSelectedBedrooms}>
                      <SelectTrigger>
                        <SelectValue placeholder="Any" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">Any</SelectItem>
                        <SelectItem value="1">1 Bedroom</SelectItem>
                        <SelectItem value="2">2 Bedrooms</SelectItem>
                        <SelectItem value="3">3 Bedrooms</SelectItem>
                        <SelectItem value="4+">4+ Bedrooms</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {/* Search Results Summary */}
              {searchQuery || selectedCity || selectedType !== "All Types" || selectedBedrooms ? (
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <span className="text-sm text-muted-foreground">
                    Found {filteredProperties.length} properties matching your criteria
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedCity("");
                      setSelectedType("All Types");
                      setSelectedPriceRange(priceRanges[0]);
                      setSelectedBedrooms("");
                    }}
                  >
                    Clear All
                  </Button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="py-8 border-b bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-2xl font-bold text-primary">{properties.length}</div>
              <div className="text-sm text-muted-foreground">Total Properties</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-primary">{properties.filter(p => p.propertyType === "sale").length}</div>
              <div className="text-sm text-muted-foreground">For Sale</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-primary">{properties.filter(p => p.propertyType === "rent").length}</div>
              <div className="text-sm text-muted-foreground">For Rent</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-primary">{tanzanianCities.length}</div>
              <div className="text-sm text-muted-foreground">Cities Covered</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 border-b">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <Shield className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Verified Listings</h3>
              <p className="text-muted-foreground">
                All properties are verified by our team for authenticity
              </p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-accent/10 flex items-center justify-center">
                <Zap className="w-8 h-8 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Quick Response</h3>
              <p className="text-muted-foreground">
                Connect with agents instantly via phone or WhatsApp
              </p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-info/10 flex items-center justify-center">
                <TrendingUp className="w-8 h-8 text-info" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Market Insights</h3>
              <p className="text-muted-foreground">
                Stay updated with the latest property market trends
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-2">
                {searchQuery || selectedCity || selectedType !== "All Types" || selectedBedrooms 
                  ? "Search Results" 
                  : "Featured Properties"}
              </h2>
              <p className="text-muted-foreground">
                {searchQuery || selectedCity || selectedType !== "All Types" || selectedBedrooms
                  ? `Found ${filteredProperties.length} properties matching your criteria`
                  : "Handpicked premium listings for you"}
              </p>
            </div>
            <Link to="/properties">
              <Button variant="outline">View All</Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(searchQuery || selectedCity || selectedType !== "All Types" || selectedBedrooms 
              ? filteredProperties.slice(0, 6)
              : featuredProperties
            ).map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>

          {/* No Results */}
          {(searchQuery || selectedCity || selectedType !== "All Types" || selectedBedrooms) && filteredProperties.length === 0 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 text-muted-foreground">
                <Home />
              </div>
              <h3 className="text-xl font-semibold mb-2">No properties found</h3>
              <p className="text-muted-foreground mb-4">
                Try adjusting your search criteria or browse all properties
              </p>
              <Button onClick={() => {
                setSearchQuery("");
                setSelectedCity("");
                setSelectedType("All Types");
                setSelectedPriceRange(priceRanges[0]);
                setSelectedBedrooms("");
              }}>
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-primary/10 to-accent/10">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Find Your Dream Property?
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of happy customers who found their perfect home with SmartDalali
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/properties">
              <Button size="lg" className="gap-2">
                Browse Properties
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="outline">
                List Your Property
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
