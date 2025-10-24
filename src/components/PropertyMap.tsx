import { Property } from "@/data/properties";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Navigation, Phone, Bed, Bath, Maximize, X, Heart, Share2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

interface PropertyMapProps {
  properties: Property[];
  center?: [number, number];
  zoom?: number;
  height?: string;
  style?: "street" | "satellite" | "terrain";
  showClusters?: boolean;
  selectedProperty?: number | null;
  onPropertySelect?: (id: number | null) => void;
}

export function PropertyMap({ 
  properties, 
  center = [-6.7924, 39.2083],
  zoom = 12,
  height = "600px",
  style = "street",
  showClusters = true,
  selectedProperty,
  onPropertySelect
}: PropertyMapProps) {
  const navigate = useNavigate();
  const [hoveredProperty, setHoveredProperty] = useState<number | null>(null);

  const validProperties = properties.filter(
    p => p.location && typeof p.location === 'string'
  );

  const getMapBackground = () => {
    switch (style) {
      case "satellite":
        return "bg-gradient-to-br from-green-900/20 to-blue-900/20";
      case "terrain":
        return "bg-gradient-to-br from-green-100/50 to-amber-100/50";
      default:
        return "bg-gradient-to-br from-primary/5 to-accent/5";
    }
  };

  const formatPrice = (price: number, type: string) => {
    if (type === "rent") {
      return `TSh ${price.toLocaleString()}/mo`;
    }
    return `TSh ${price.toLocaleString()}`;
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      sale: "bg-primary",
      rent: "bg-info", 
      land: "bg-warning",
    };
    return colors[type] || "bg-muted";
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      sale: "For Sale",
      rent: "For Rent",
      land: "Land",
    };
    return labels[type] || type;
  };

  return (
    <div 
      style={{ height, width: "100%" }} 
      className={`relative ${getMapBackground()} border rounded-lg overflow-hidden`}
    >
      {/* Map Placeholder */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center p-8">
          <Navigation className="h-16 w-16 mx-auto mb-4 text-primary animate-pulse" />
          <h3 className="text-xl font-semibold mb-2">Interactive Map View</h3>
          <p className="text-muted-foreground mb-4">
            Map visualization coming soon with Mapbox integration
          </p>
          <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
            <Badge variant="outline">
              {validProperties.length} Properties
            </Badge>
            <Badge variant="outline">
              {style} View
            </Badge>
            {showClusters && (
              <Badge variant="outline">
                Clusters On
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Simulated Map Markers */}
      <div className="absolute inset-0 pointer-events-none">
        {validProperties.map((property, index) => {
          const isSelected = selectedProperty === property.id;
          const isHovered = hoveredProperty === property.id;
          
          // Simulate marker positions based on location string
          const lat = -6.7924 + (Math.random() - 0.5) * 0.1; // Random near Dar es Salaam
          const lng = 39.2083 + (Math.random() - 0.5) * 0.1;
          const x = ((lng + 39.5) / 0.5) * 100;
          const y = ((lat + 6.5) / 0.5) * 100;
          
          return (
            <div
              key={property.id}
              className={`absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 pointer-events-auto transition-all duration-200 ${
                isSelected ? 'scale-125 z-20' : isHovered ? 'scale-110 z-10' : 'scale-100'
              }`}
              style={{ 
                left: `${Math.max(5, Math.min(95, x))}%`, 
                top: `${Math.max(5, Math.min(95, y))}%` 
              }}
              onMouseEnter={() => setHoveredProperty(property.id)}
              onMouseLeave={() => setHoveredProperty(null)}
              onClick={() => onPropertySelect?.(property.id)}
            >
              <div className={`relative w-full h-full ${getTypeColor(property.type)} rounded-full border-2 border-white shadow-lg cursor-pointer flex items-center justify-center`}>
                <MapPin className="w-4 h-4 text-white" />
                {property.featured && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-accent rounded-full border border-white" />
                )}
              </div>
              
              {/* Price Tooltip */}
              {(isSelected || isHovered) && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-white rounded-lg shadow-lg border p-2 whitespace-nowrap z-30">
                  <div className="text-xs font-semibold text-primary">
                    {formatPrice(property.price, property.type)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {property.propertyType}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Selected Property Detail Panel */}
      {selectedProperty && (
        <div className="absolute bottom-0 left-0 right-0 bg-background/95 backdrop-blur p-4 max-h-80 overflow-y-auto border-t">
          {(() => {
            const property = validProperties.find(p => p.id === selectedProperty);
            if (!property) return null;
            
            return (
              <div className="max-w-4xl mx-auto">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg font-semibold">Property Details</h3>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onPropertySelect?.(null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex gap-4">
                    <img
                      src={property.images[0]}
                      alt={property.title}
                      className="w-24 h-24 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium mb-1">{property.title}</h4>
                      <p className="text-sm text-muted-foreground mb-2">
                        {property.location}
                      </p>
                      <div className="flex items-center gap-2">
                        <Badge className={getTypeColor(property.type)}>
                          {getTypeLabel(property.type)}
                        </Badge>
                        {property.featured && (
                          <Badge variant="secondary">Featured</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="text-lg font-bold text-primary">
                      {formatPrice(property.price, property.type)}
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      {property.bedrooms && (
                        <div className="flex items-center gap-1">
                          <Bed className="w-4 h-4" />
                          <span>{property.bedrooms}</span>
                        </div>
                      )}
                      {property.bathrooms && (
                        <div className="flex items-center gap-1">
                          <Bath className="w-4 h-4" />
                          <span>{property.bathrooms}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <Maximize className="w-4 h-4" />
                        <span>{property.area} m²</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="w-4 h-4" />
                      <span>{property.agentPhone}</span>
                    </div>
                    
                    <div className="flex gap-2 pt-2">
                      <Button size="sm" className="flex-1">
                        <Phone className="w-3 h-3 mr-1" />
                        Contact
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1">
                        View Details
                      </Button>
                      <Button size="sm" variant="outline">
                        <Heart className="w-3 h-3" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Share2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Property List Overlay (when no property is selected) */}
      {!selectedProperty && (
        <div className="absolute bottom-0 left-0 right-0 bg-background/95 backdrop-blur p-4 max-h-64 overflow-y-auto">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">Properties on Map</h3>
              <Badge variant="secondary">{validProperties.length} Properties</Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {validProperties.slice(0, 8).map((property) => (
                <Card 
                  key={property.id} 
                  className={`hover:bg-muted/50 transition-colors cursor-pointer ${
                    selectedProperty === property.id ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => onPropertySelect?.(property.id)}
                  onMouseEnter={() => setHoveredProperty(property.id)}
                  onMouseLeave={() => setHoveredProperty(null)}
                >
                  <CardContent className="p-3">
                    <div className="flex items-start gap-3">
                      <img
                        src={property.images[0]}
                        alt={property.title}
                        className="w-16 h-16 rounded object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm truncate">{property.title}</h4>
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                          <MapPin className="h-3 w-3" />
                          {property.location.split(',')[0]}
                        </p>
                        <div className="flex items-center justify-between mt-1">
                          <p className="text-sm font-semibold text-primary">
                            {formatPrice(property.price, property.type)}
                          </p>
                          <Badge className={`text-xs ${getTypeColor(property.type)}`}>
                            {property.type}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            {validProperties.length > 8 && (
              <Button 
                variant="outline" 
                className="w-full mt-3"
                onClick={() => navigate("/properties")}
              >
                View All {validProperties.length} Properties
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
