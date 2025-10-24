import { useState, useEffect } from "react";
import { fetchProperties } from "@/data/properties";
import { PropertyMap } from "@/components/PropertyMap";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Search, Filter, MapPin, Layers, Navigation, Grid3x3 } from "lucide-react";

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

const priceRanges = [
  { label: "Any Price", min: 0, max: Infinity },
  { label: "Under 500K", min: 0, max: 500000 },
  { label: "500K - 1M", min: 500000, max: 1000000 },
  { label: "1M - 2M", min: 1000000, max: 2000000 },
  { label: "2M - 5M", min: 2000000, max: 5000000 },
  { label: "5M+", min: 5000000, max: Infinity }
];

export default function MapView() {
  const [properties, setProperties] = useState<any[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedCity, setSelectedCity] = useState<string>("all");
  const [selectedPriceRange, setSelectedPriceRange] = useState(priceRanges[0]);
  const [showClusters, setShowClusters] = useState(true);
  const [mapStyle, setMapStyle] = useState<"street" | "satellite" | "terrain">("street");
  const [selectedProperty, setSelectedProperty] = useState<number | null>(null);

  const types = [...new Set(properties.map(p => p.type))];

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetchProperties();
        if (!mounted) return;
        setProperties(res || []);
        setFilteredProperties(res || []);
      } catch (e) {
        // ignore
      }
    })();

    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    handleFilter();
  }, [searchQuery, selectedType, selectedCity, selectedPriceRange]);

  const handleFilter = () => {
    let filtered = properties;

    if (searchQuery) {
      filtered = filtered.filter(p => 
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.location.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.location.address.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedType !== "all") {
      filtered = filtered.filter(p => p.type === selectedType);
    }

    if (selectedCity !== "all") {
      filtered = filtered.filter(p => p.location.city === selectedCity);
    }

    filtered = filtered.filter(p => 
      p.price >= selectedPriceRange.min && p.price <= selectedPriceRange.max
    );

    setFilteredProperties(filtered);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedType("all");
    setSelectedCity("all");
    setSelectedPriceRange(priceRanges[0]);
  };

  const activeFiltersCount = [
    searchQuery,
    selectedType !== "all" ? selectedType : "",
    selectedCity !== "all" ? selectedCity : "",
    selectedPriceRange.label !== "Any Price" ? selectedPriceRange.label : ""
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <MapPin className="h-8 w-8 text-primary" />
                Property Map
              </h1>
              <p className="text-muted-foreground">
                Explore {filteredProperties.length} properties on an interactive map
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="gap-1">
                <Grid3x3 className="h-3 w-3" />
                {filteredProperties.length} Properties
              </Badge>
              {activeFiltersCount > 0 && (
                <Badge variant="outline" className="gap-1">
                  <Filter className="h-3 w-3" />
                  {activeFiltersCount} Active
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex h-[calc(100vh-80px)]">
        {/* Sidebar Filters */}
        <div className="w-80 border-r bg-muted/30 overflow-y-auto">
          <div className="p-4 space-y-6">
            {/* Search */}
            <div>
              <Label className="text-sm font-medium mb-2 block">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by location, name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Property Type */}
            <div>
              <Label className="text-sm font-medium mb-2 block">Property Type</Label>
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger>
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {types.map(type => (
                    <SelectItem key={type} value={type} className="capitalize">
                      {type === "sale" ? "For Sale" : type === "rent" ? "For Rent" : type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* City */}
            <div>
              <Label className="text-sm font-medium mb-2 block">City</Label>
              <Select value={selectedCity} onValueChange={setSelectedCity}>
                <SelectTrigger>
                  <SelectValue placeholder="All Cities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Cities</SelectItem>
                  {tanzanianCities.map(city => (
                    <SelectItem key={city} value={city}>{city}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Price Range */}
            <div>
              <Label className="text-sm font-medium mb-2 block">Price Range</Label>
              <Select value={selectedPriceRange.label} onValueChange={(value) => {
                const range = priceRanges.find(r => r.label === value);
                if (range) setSelectedPriceRange(range);
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Any Price" />
                </SelectTrigger>
                <SelectContent>
                  {priceRanges.map(range => (
                    <SelectItem key={range.label} value={range.label}>{range.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Map Options */}
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium mb-2 block">Map Style</Label>
                <Select value={mapStyle} onValueChange={(value: any) => setMapStyle(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="street">Street</SelectItem>
                    <SelectItem value="satellite">Satellite</SelectItem>
                    <SelectItem value="terrain">Terrain</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="clusters" className="text-sm font-medium">
                  Cluster Markers
                </Label>
                <Switch
                  id="clusters"
                  checked={showClusters}
                  onCheckedChange={setShowClusters}
                />
              </div>
            </div>

            {/* Clear Filters */}
            {activeFiltersCount > 0 && (
              <Button variant="outline" onClick={clearFilters} className="w-full">
                Clear All Filters
              </Button>
            )}

            {/* Quick Stats */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">For Sale</span>
                  <span className="font-medium">
                    {filteredProperties.filter(p => p.type === "sale").length}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">For Rent</span>
                  <span className="font-medium">
                    {filteredProperties.filter(p => p.type === "rent").length}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Land</span>
                  <span className="font-medium">
                    {filteredProperties.filter(p => p.type === "land").length}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Featured</span>
                  <span className="font-medium">
                    {filteredProperties.filter(p => p.featured).length}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Map Area */}
        <div className="flex-1 relative">
          <PropertyMap 
            properties={filteredProperties}
            height="100%"
            style={mapStyle}
            showClusters={showClusters}
            selectedProperty={selectedProperty}
            onPropertySelect={setSelectedProperty}
          />
          
          {/* Map Controls Overlay */}
          <div className="absolute top-4 right-4 bg-card rounded-lg shadow-lg border p-2 space-y-2">
            <Button size="sm" variant="outline" className="w-full justify-start gap-2">
              <Layers className="h-4 w-4" />
              Layers
            </Button>
            <Button size="sm" variant="outline" className="w-full justify-start gap-2">
              <Navigation className="h-4 w-4" />
              My Location
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
