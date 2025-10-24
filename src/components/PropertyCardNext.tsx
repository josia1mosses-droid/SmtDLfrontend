'use client';

import { MapPin, Bed, Bath, Maximize, Phone, Heart, Share2, Calendar, Star } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Property } from "@/types/property";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface PropertyCardProps {
  property: Property;
  viewMode?: 'grid' | 'list';
  onLike?: () => void;
  onShare?: () => void;
  onContact?: () => void;
}

export function PropertyCard({ property, viewMode = 'grid', onLike, onShare, onContact }: PropertyCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const router = useRouter();
  
  const formatPrice = (price: string, type: string) => {
    // Extract numeric value from price string
    const numericPrice = parseInt(price.replace(/[^0-9]/g, ''));
    if (type === "rent") {
      return `TSh ${numericPrice.toLocaleString()}/mo`;
    }
    return `TSh ${numericPrice.toLocaleString()}`;
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      sale: "For Sale",
      rent: "For Rent",
      land: "Land",
    };
    return labels[type] || type;
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      sale: "bg-primary",
      rent: "bg-blue-500", 
      land: "bg-orange-500",
    };
    return colors[type] || "bg-muted";
  };

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsLiked(!isLiked);
    onLike?.();
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.share) {
      try {
        await navigator.share({
          title: property.title,
          text: property.description,
          url: window.location.origin + `/property/${property.id}`
        });
      } catch (err) {
        console.log('Error sharing:', err);
        // Fallback to clipboard
        try {
          await navigator.clipboard.writeText(window.location.origin + `/property/${property.id}`);
        } catch (clipboardErr) {
          console.log('Clipboard access denied:', clipboardErr);
          // Fallback: select the text
          const textArea = document.createElement('textarea');
          textArea.value = window.location.origin + `/property/${property.id}`;
          document.body.appendChild(textArea);
          textArea.select();
          document.execCommand('copy');
          document.body.removeChild(textArea);
        }
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(window.location.origin + `/property/${property.id}`);
      } catch (err) {
        console.log('Clipboard access denied:', err);
        // Fallback: select the text
        const textArea = document.createElement('textarea');
        textArea.value = window.location.origin + `/property/${property.id}`;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
    }
    onShare?.();
  };

  const handleCardClick = () => {
    router.push(`/property/${property.id}`);
  };

  const handleContact = (e: React.MouseEvent) => {
    e.stopPropagation();
    onContact?.();
  };

  return (
    <Card 
      className="group cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 overflow-hidden border-0 shadow-md"
      onClick={handleCardClick}
    >
      {/* Image Section */}
      <div className="relative h-56 overflow-hidden">
        <img
          src={property.image?.[0] || property.image}
          alt={property.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        
        {/* Overlay Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge className={`${getTypeColor(property.type)} text-white border-0`}>
            {getTypeLabel(property.type)}
          </Badge>
          {property.featured && (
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
            onClick={handleLike}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} />
          </Button>
          <Button
            size="sm"
            variant="secondary"
            className="h-8 w-8 p-0 bg-white/90 hover:bg-white"
            onClick={handleShare}
          >
            <Share2 className="w-4 h-4" />
          </Button>
        </div>

        {/* Price Tag */}
        <div className="absolute bottom-3 left-3">
          <div className="bg-white/95 backdrop-blur-sm px-3 py-2 rounded-lg shadow-lg">
            <div className="text-lg font-bold text-primary">
              {formatPrice(property.price, property.type)}
            </div>
          </div>
        </div>
      </div>

      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <CardTitle className="text-xl group-hover:text-primary transition-colors line-clamp-1 mb-1">
              {property.title}
            </CardTitle>
            <CardDescription className="flex items-center gap-1 text-sm">
              <MapPin className="w-3 h-3 flex-shrink-0" />
              <span className="line-clamp-1">{property.location}</span>
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0 space-y-4">
        {/* Property Features */}
        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
          {property.description}
        </p>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          {property.bedrooms && (
            <div className="flex items-center gap-1.5 bg-muted/50 px-2 py-1 rounded">
              <Bed className="w-4 h-4" />
              <span className="font-medium">{property.bedrooms}</span>
            </div>
          )}
          {property.bathrooms && (
            <div className="flex items-center gap-1.5 bg-muted/50 px-2 py-1 rounded">
              <Bath className="w-4 h-4" />
              <span className="font-medium">{property.bathrooms}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 bg-muted/50 px-2 py-1 rounded">
            <Maximize className="w-4 h-4" />
            <span className="font-medium">{property.area} m²</span>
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
                  <Phone className="w-3 h-3" />
                  {property.agent.phone}
                </p>
              </div>
            </div>
            <Button size="sm" className="gap-1" onClick={handleContact}>
              <Phone className="w-3 h-3" />
              Contact
            </Button>
          </div>
        </div>

        {/* Listing Date */}
        <div className="flex items-center gap-1 text-xs text-muted-foreground pt-2 border-t">
          <Calendar className="w-3 h-3" />
          Listed {new Date(property.createdAt || property.listedDate).toLocaleDateString()}
        </div>
      </CardContent>
    </Card>
  );
}