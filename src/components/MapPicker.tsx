'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Search, Navigation } from 'lucide-react';

interface MapPickerProps {
  onLocationSelect: (lat: number, lng: number, address: string) => void;
  initialLat?: number;
  initialLng?: number;
  height?: string;
}

export function MapPicker({
  onLocationSelect,
  initialLat = -6.7924,
  initialLng = 39.2083,
  height = '400px'
}: MapPickerProps) {
  const [markerPosition, setMarkerPosition] = useState({ lat: initialLat, lng: initialLng });
  const [address, setAddress] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  useEffect(() => {
    // Initialize map when component mounts
    if (typeof window !== 'undefined' && mapRef.current) {
      initializeMap();
    }
  }, []);

  const initializeMap = () => {
    // This is a placeholder for Google Maps initialization
    // In a real implementation, you would initialize Google Maps here
    console.log('Initializing map at:', markerPosition.lat, markerPosition.lng);
    
    // For now, we'll create a simple placeholder
    if (mapRef.current) {
      mapRef.current.innerHTML = `
        <div class="w-full h-full bg-gray-100 flex items-center justify-center border rounded-lg">
          <div class="text-center">
            <MapPin class="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p class="text-gray-600 mb-2">Map View</p>
            <p class="text-sm text-gray-500">Click to set location</p>
            <p class="text-xs text-gray-400 mt-2">
              Lat: ${markerPosition.lat.toFixed(4)}, Lng: ${markerPosition.lng.toFixed(4)}
            </p>
          </div>
        </div>
      `;
    }
  };

  const handleMapClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!mapRef.current) return;

    const rect = mapRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Convert pixel coordinates to lat/lng (simplified)
    // In a real implementation, you would use Google Maps API
    const newLat = initialLat + (y - rect.height / 2) * 0.001;
    const newLng = initialLng + (x - rect.width / 2) * 0.001;

    setMarkerPosition({ lat: newLat, lng: newLng });
    
    // Reverse geocode to get address (placeholder)
    const newAddress = `Location at ${newLat.toFixed(4)}, ${newLng.toFixed(4)}`;
    setAddress(newAddress);
    onLocationSelect(newLat, newLng, newAddress);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    try {
      // Placeholder for geocoding API call
      // In a real implementation, you would use Google Geocoding API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock response
      const mockLat = initialLat + (Math.random() - 0.5) * 0.1;
      const mockLng = initialLng + (Math.random() - 0.5) * 0.1;
      const mockAddress = searchQuery;

      setMarkerPosition({ lat: mockLat, lng: mockLng });
      setAddress(mockAddress);
      onLocationSelect(mockLat, mockLng, mockAddress);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setMarkerPosition({ lat: latitude, lng: longitude });
        
        // Reverse geocode to get address (placeholder)
        const currentAddress = `Current location at ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        setAddress(currentAddress);
        onLocationSelect(latitude, longitude, currentAddress);
        setIsLoading(false);
      },
      (error) => {
        console.error('Geolocation error:', error);
        setIsLoading(false);
        alert('Unable to get your location');
      }
    );
  };

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search for a location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            className="pl-10"
          />
        </div>
        <Button
          variant="outline"
          onClick={handleSearch}
          disabled={isLoading}
        >
          {isLoading ? 'Searching...' : 'Search'}
        </Button>
        <Button
          variant="outline"
          onClick={handleCurrentLocation}
          disabled={isLoading}
        >
          <Navigation className="h-4 w-4" />
        </Button>
      </div>

      {/* Map */}
      <Card>
        <CardContent className="p-0">
          <div
            ref={mapRef}
            className="cursor-crosshair"
            style={{ height }}
            onClick={handleMapClick}
          />
        </CardContent>
      </Card>

      {/* Selected Location Info */}
      {address && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-primary mt-0.5" />
              <div className="flex-1">
                <Label className="text-sm font-medium">Selected Location</Label>
                <p className="text-sm text-muted-foreground mt-1">{address}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Coordinates: {markerPosition.lat.toFixed(6)}, {markerPosition.lng.toFixed(6)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      <div className="text-sm text-muted-foreground">
        <p>• Click on the map to set the property location</p>
        <p>• Use the search bar to find a specific address</p>
        <p>• Click the location button to use your current location</p>
      </div>
    </div>
  );
}