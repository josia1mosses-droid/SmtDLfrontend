'use client';

import { MapPin, Bed, Bath, Maximize2, Phone, Heart, Share2, Star } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { useState } from "react";

interface Property {
  id: number;
  title: string;
  description: string;
  price: string;
  type: string;
  status: string;
  location: string;
  image: string;
  bedrooms: number;
  bathrooms: number;
  area: string;
  listedDate: string;
  agent: {
    name: string;
    phone: string;
    rating: number;
  };
}

interface PropertyCardProps {
  property: Property;
  viewMode?: 'grid' | 'list';
  onLike?: () => void;
  onShare?: () => void;
  onContact?: () => void;
}

export function SimplePropertyCard({ property, viewMode = 'grid', onLike, onShare, onContact }: PropertyCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  
  const handleLike = () => {
    setIsLiked(!isLiked);
    onLike?.();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: property.title,
          text: property.description,
          url: window.location.origin + `/property/${property.id}`
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.origin + `/property/${property.id}`);
    }
    onShare?.();
  };

  return (
    <Card className="group cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 overflow-hidden border-0 shadow-md">
      {/* Image Section */}
      <div className="relative h-56 overflow-hidden">
        <img
          src={property.image}
          alt={property.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        
        {/* Overlay Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge className="bg-primary text-white border-0">
            {property.type}
          </Badge>
          {property.status === 'featured' && (
            <Badge className="bg-yellow-500 text-white border-0">
              <Star className="w-3 h-3 mr-1" />
              Featured
            </Badge>
          )}
        </div>

        {/* Action Buttons */}
        <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <Button
            size="sm"
            variant="secondary"
            className="h-8 w-8 p-0 bg-white/90 hover:bg-white"
            onClick={(e) => {
              e.stopPropagation();
              handleLike();
            }}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} />
          </Button>
          <Button
            size="sm"
            variant="secondary"
            className="h-8 w-8 p-0 bg-white/90 hover:bg-white"
            onClick={(e) => {
              e.stopPropagation();
              handleShare();
            }}
          >
            <Share2 className="w-4 h-4" />
          </Button>
        </div>

        {/* Price Tag */}
        <div className="absolute bottom-3 left-3">
          <div className="bg-white/95 backdrop-blur-sm px-3 py-2 rounded-lg shadow-lg">
            <div className="text-lg font-bold text-primary">
              {property.price}
            </div>
          </div>
        </div>
      </div>

      <CardContent className="p-4 space-y-4">
        {/* Title and Location */}
        <div>
          <h3 className="text-xl font-semibold group-hover:text-primary transition-colors line-clamp-1 mb-1">
            {property.title}
          </h3>
          <p className="text-sm text-muted-foreground flex items-center gap-1">
            <MapPin className="w-3 h-3 flex-shrink-0" />
            <span className="line-clamp-1">{property.location}</span>
          </p>
        </div>

        {/* Property Features */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          {property.bedrooms > 0 && (
            <div className="flex items-center gap-1.5 bg-muted/50 px-2 py-1 rounded">
              <Bed className="w-4 h-4" />
              <span className="font-medium">{property.bedrooms}</span>
            </div>
          )}
          {property.bathrooms > 0 && (
            <div className="flex items-center gap-1.5 bg-muted/50 px-2 py-1 rounded">
              <Bath className="w-4 h-4" />
              <span className="font-medium">{property.bathrooms}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 bg-muted/50 px-2 py-1 rounded">
            <Maximize2 className="w-4 h-4" />
            <span className="font-medium">{property.area}</span>
          </div>
        </div>

        {/* Agent Information */}
        <div className="border-t pt-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <span className="text-primary font-semibold text-sm">
                  {property.agent.name.charAt(0)}
                </span>
              </div>
              <div>
                <p className="font-medium text-foreground text-sm">{property.agent.name}</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                  {property.agent.rating}
                </p>
              </div>
            </div>
            <Button size="sm" className="gap-1" onClick={onContact}>
              <Phone className="w-3 h-3" />
              Contact
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}