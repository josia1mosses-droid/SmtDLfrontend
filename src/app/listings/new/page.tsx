'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ImageUploader } from '@/components/ImageUploader';
import { MapPicker } from '@/components/MapPicker';
import { Building2, MapPin, Image, FileText, Check, Loader2, ArrowLeft, ArrowRight } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { propertiesAPI } from '@/lib/api';

interface PropertyData {
  title: string;
  description: string;
  price: string;
  type: string;
  propertyType: string;
  bedrooms: string;
  bathrooms: string;
  area: string;
  latitude: string;
  longitude: string;
  address: string;
  city: string;
  status: string;
}

const steps = [
  { id: 1, title: 'Basic Details', icon: FileText },
  { id: 2, title: 'Location', icon: MapPin },
  { id: 3, title: 'Media', icon: Image },
  { id: 4, title: 'Review', icon: Check },
];

const propertyTypes = [
  'Apartment',
  'House',
  'Villa',
  'Land',
  'Commercial',
  'Office',
  'Studio',
  'Penthouse',
];

const cities = [
  'Dar es Salaam',
  'Arusha',
  'Mwanza',
  'Dodoma',
  'Zanzibar',
  'Mbeya',
  'Morogoro',
  'Tanga',
  'Kilimanjaro',
  'Iringa',
];

export default function NewListingPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [propertyData, setPropertyData] = useState<PropertyData>({
    title: '',
    description: '',
    price: '',
    type: 'sale',
    propertyType: '',
    bedrooms: '',
    bathrooms: '',
    area: '',
    latitude: '',
    longitude: '',
    address: '',
    city: '',
    status: 'published',
  });

  useEffect(() => {
    // Check if user is authenticated and is an agent
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please login to create a listing",
        variant: "destructive",
      });
      router.push('/login');
      return;
    }

    if (!user.groups || !user.groups.includes('agent')) {
      toast({
        title: "Access Denied",
        description: "Only agents can create property listings",
        variant: "destructive",
      });
      router.push('/');
      return;
    }
  }, [user, router, toast]);

  const handleInputChange = (field: keyof PropertyData, value: string) => {
    setPropertyData(prev => ({ ...prev, [field]: value }));
  };

  const handleLocationSelect = (lat: number, lng: number, address: string) => {
    setPropertyData(prev => ({
      ...prev,
      latitude: lat.toString(),
      longitude: lng.toString(),
      address,
    }));
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        return !!(
          propertyData.title &&
          propertyData.description &&
          propertyData.price &&
          propertyData.propertyType &&
          propertyData.area
        );
      case 2:
        return !!(
          propertyData.latitude &&
          propertyData.longitude &&
          propertyData.address &&
          propertyData.city
        );
      case 3:
        return uploadedImages.length > 0;
      case 4:
        return true; // Review step doesn't need validation
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, steps.length));
    } else {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep(3)) {
      toast({
        title: "Validation Error",
        description: "Please upload at least one image",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const formData = new FormData();
      
      // Add all property data
      Object.entries(propertyData).forEach(([key, value]) => {
        if (value) formData.append(key, value);
      });

      // Add images
      uploadedImages.forEach((image, index) => {
        formData.append(`images`, image);
      });

  const response = await propertiesAPI.createProperty(formData);
      
      toast({
        title: "Listing Created",
        description: "Your property has been successfully listed",
      });
      
  router.push(`/property/${response.data.id}`);
    } catch (error: unknown) {
      const errorMessage = error && typeof error === 'object' && 'response' in error 
        ? (error as any).response?.data?.message 
        : "Failed to create listing";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const progress = ((currentStep - 1) / (steps.length - 1)) * 100;

  if (!user || !user.groups || !user.groups.includes('agent')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Create New Listing</h1>
            <p className="text-muted-foreground">
              List your property on SmartDalaliTZ and reach thousands of potential buyers
            </p>
          </div>

          {/* Progress */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              {steps.map((step) => {
                const Icon = step.icon;
                const isActive = step.id === currentStep;
                const isCompleted = step.id < currentStep;
                
                return (
                  <div key={step.id} className="flex items-center">
                    <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                      isActive
                        ? 'border-primary bg-primary text-primary-foreground'
                        : isCompleted
                        ? 'border-green-500 bg-green-500 text-white'
                        : 'border-muted-foreground/30 text-muted-foreground'
                    }`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className={`ml-2 text-sm font-medium ${
                      isActive ? 'text-primary' : isCompleted ? 'text-green-500' : 'text-muted-foreground'
                    }`}>
                      {step.title}
                    </span>
                  </div>
                );
              })}
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Form Content */}
          <Card>
            <CardContent className="p-6">
              {/* Step 1: Basic Details */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold mb-2">Basic Details</h2>
                    <p className="text-muted-foreground">
                      Tell us about your property
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="title">Property Title *</Label>
                      <Input
                        id="title"
                        placeholder="e.g., Modern 3BR Apartment in Masaki"
                        value={propertyData.title}
                        onChange={(e) => handleInputChange('title', e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="price">Price (TZS) *</Label>
                      <Input
                        id="price"
                        type="number"
                        placeholder="e.g., 1200000"
                        value={propertyData.price}
                        onChange={(e) => handleInputChange('price', e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="type">Listing Type *</Label>
                      <Select value={propertyData.type} onValueChange={(value) => handleInputChange('type', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select listing type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sale">For Sale</SelectItem>
                          <SelectItem value="rent">For Rent</SelectItem>
                          <SelectItem value="land">Land</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="propertyType">Property Type *</Label>
                      <Select value={propertyData.propertyType} onValueChange={(value) => handleInputChange('propertyType', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select property type" />
                        </SelectTrigger>
                        <SelectContent>
                          {propertyTypes.map((type) => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bedrooms">Bedrooms</Label>
                      <Input
                        id="bedrooms"
                        type="number"
                        placeholder="e.g., 3"
                        value={propertyData.bedrooms}
                        onChange={(e) => handleInputChange('bedrooms', e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bathrooms">Bathrooms</Label>
                      <Input
                        id="bathrooms"
                        type="number"
                        placeholder="e.g., 2"
                        value={propertyData.bathrooms}
                        onChange={(e) => handleInputChange('bathrooms', e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="area">Area (m²) *</Label>
                      <Input
                        id="area"
                        type="number"
                        placeholder="e.g., 150"
                        value={propertyData.area}
                        onChange={(e) => handleInputChange('area', e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="city">City *</Label>
                      <Select value={propertyData.city} onValueChange={(value) => handleInputChange('city', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select city" />
                        </SelectTrigger>
                        <SelectContent>
                          {cities.map((city) => (
                            <SelectItem key={city} value={city}>{city}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      placeholder="Describe your property in detail..."
                      value={propertyData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      rows={6}
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Location */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold mb-2">Location</h2>
                    <p className="text-muted-foreground">
                      Pinpoint your property location on the map
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="address">Address *</Label>
                      <Input
                        id="address"
                        placeholder="Enter the property address"
                        value={propertyData.address}
                        onChange={(e) => handleInputChange('address', e.target.value)}
                      />
                    </div>

                    <MapPicker
                      onLocationSelect={handleLocationSelect}
                      initialLat={-6.7924}
                      initialLng={39.2083}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Latitude</Label>
                        <Input
                          value={propertyData.latitude}
                          onChange={(e) => handleInputChange('latitude', e.target.value)}
                          placeholder="Auto-filled from map"
                          readOnly
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Longitude</Label>
                        <Input
                          value={propertyData.longitude}
                          onChange={(e) => handleInputChange('longitude', e.target.value)}
                          placeholder="Auto-filled from map"
                          readOnly
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Media */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold mb-2">Property Images</h2>
                    <p className="text-muted-foreground">
                      Upload high-quality images of your property
                    </p>
                  </div>

                  <ImageUploader
                    maxFiles={10}
                    maxSize={5 * 1024 * 1024}
                    onChange={setUploadedImages}
                  />

                  <Alert>
                    <Building2 className="h-4 w-4" />
                    <AlertDescription>
                      Upload clear, well-lit images of your property. Include exterior, interior, and any special features.
                    </AlertDescription>
                  </Alert>
                </div>
              )}

              {/* Step 4: Review */}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold mb-2">Review & Submit</h2>
                    <p className="text-muted-foreground">
                      Review your listing details before submitting
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-semibold mb-4">Property Details</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Title:</span>
                          <span>{propertyData.title}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Price:</span>
                          <span>TSh {parseInt(propertyData.price).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Type:</span>
                          <span>{propertyData.type}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Property Type:</span>
                          <span>{propertyData.propertyType}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Area:</span>
                          <span>{propertyData.area} m²</span>
                        </div>
                        {propertyData.bedrooms && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Bedrooms:</span>
                            <span>{propertyData.bedrooms}</span>
                          </div>
                        )}
                        {propertyData.bathrooms && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Bathrooms:</span>
                            <span>{propertyData.bathrooms}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold mb-4">Location</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Address:</span>
                          <span>{propertyData.address}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">City:</span>
                          <span>{propertyData.city}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Description</h3>
                    <p className="text-muted-foreground">{propertyData.description}</p>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Images</h3>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{uploadedImages.length} images uploaded</Badge>
                    </div>
                  </div>

                  <Alert>
                    <Building2 className="h-4 w-4" />
                    <AlertDescription>
                      By submitting this listing, you agree to our terms and conditions. Your listing will be reviewed and published within 24 hours.
                    </AlertDescription>
                  </Alert>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-6 border-t">
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={currentStep === 1}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Previous
                </Button>

                {currentStep === steps.length ? (
                  <Button
                    onClick={handleSubmit}
                    disabled={isLoading}
                    className="min-w-[120px]"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      'Submit Listing'
                    )}
                  </Button>
                ) : (
                  <Button onClick={handleNext}>
                    Next
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}