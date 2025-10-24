'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { X, Upload, Image as ImageIcon, Loader2, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ImageFile {
  id: string;
  file: File;
  preview: string;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
}

interface ImageUploaderProps {
  maxFiles?: number;
  maxSize?: number; // in bytes
  accept?: string;
  value?: File[];
  onChange?: (files: File[]) => void;
  disabled?: boolean;
}

export function ImageUploader({
  maxFiles = 10,
  maxSize = 5 * 1024 * 1024, // 5MB
  accept = 'image/*',
  value = [],
  onChange,
  disabled = false,
}: ImageUploaderProps) {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const { toast } = useToast();

  const validateFile = (file: File): string | null => {
    if (!file.type.startsWith('image/')) {
      return 'Only image files are allowed';
    }
    
    if (file.size > maxSize) {
      return `File size must be less than ${(maxSize / 1024 / 1024).toFixed(1)}MB`;
    }
    
    return null;
  };

  const createPreview = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
    });
  };

  const addFiles = async (newFiles: FileList | File[]) => {
    const filesArray = Array.from(newFiles);
    
    if (images.length + filesArray.length > maxFiles) {
      toast({
        title: "Too Many Files",
        description: `You can only upload up to ${maxFiles} files`,
        variant: "destructive",
      });
      return;
    }

    const validFiles: ImageFile[] = [];
    
    for (const file of filesArray) {
      const error = validateFile(file);
      if (error) {
        toast({
          title: "Invalid File",
          description: `${file.name}: ${error}`,
          variant: "destructive",
        });
        continue;
      }

      const preview = await createPreview(file);
      validFiles.push({
        id: Math.random().toString(36).substr(2, 9),
        file,
        preview,
        progress: 0,
        status: 'pending',
      });
    }

    const updatedImages = [...images, ...validFiles];
    setImages(updatedImages);
    
    // Simulate upload progress
    validFiles.forEach((image) => {
      simulateUpload(image.id);
    });
  };

  const simulateUpload = (imageId: string) => {
    setImages(prev => prev.map(img => 
      img.id === imageId ? { ...img, status: 'uploading' as const } : img
    ));

    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 30;
      
      if (progress >= 100) {
        clearInterval(interval);
        setImages(prev => prev.map(img => 
          img.id === imageId ? { ...img, progress: 100, status: 'success' as const } : img
        ));
      } else {
        setImages(prev => prev.map(img => 
          img.id === imageId ? { ...img, progress: Math.min(progress, 99) } : img
        ));
      }
    }, 300);
  };

  const removeImage = (imageId: string) => {
    setImages(prev => prev.filter(img => img.id !== imageId));
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (disabled) return;
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      addFiles(files);
    }
  }, [disabled, addFiles]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      addFiles(files);
    }
    // Reset input value to allow selecting the same file again
    e.target.value = '';
  };

  const reorderImages = (fromIndex: number, toIndex: number) => {
    const reorderedImages = [...images];
    const [movedImage] = reorderedImages.splice(fromIndex, 1);
    reorderedImages.splice(toIndex, 0, movedImage);
    setImages(reorderedImages);
  };

  const successfulImages = images.filter(img => img.status === 'success');
  const hasErrors = images.some(img => img.status === 'error');

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      <Card
        className={`border-2 border-dashed transition-colors ${
          isDragOver
            ? 'border-primary bg-primary/5'
            : 'border-muted-foreground/25 hover:border-muted-foreground/50'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <CardContent className="p-8 text-center">
          <input
            type="file"
            multiple
            accept={accept}
            onChange={handleFileInput}
            disabled={disabled}
            className="hidden"
            id="image-upload"
          />
          <label
            htmlFor="image-upload"
            className={`cursor-pointer ${disabled ? 'cursor-not-allowed' : ''}`}
          >
            <div className="flex flex-col items-center space-y-4">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Upload className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-lg font-medium">
                  {isDragOver ? 'Drop images here' : 'Upload images'}
                </p>
                <p className="text-sm text-muted-foreground">
                  Drag and drop or click to select files
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Maximum {maxFiles} files, up to {(maxSize / 1024 / 1024).toFixed(1)}MB each
                </p>
              </div>
            </div>
          </label>
        </CardContent>
      </Card>

      {/* Error Alert */}
      {hasErrors && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Some images failed to upload. Please check the error messages below.
          </AlertDescription>
        </Alert>
      )}

      {/* Image Grid */}
      {images.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {successfulImages.length} of {images.length} images uploaded successfully
            </p>
            {images.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setImages([])}
                disabled={disabled}
              >
                Clear All
              </Button>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((image, index) => (
              <Card key={image.id} className="overflow-hidden">
                <div className="relative aspect-square">
                  <img
                    src={image.preview}
                    alt={`Upload ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                  
                  {/* Status Overlay */}
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    {image.status === 'pending' && (
                      <div className="text-white text-center">
                        <Upload className="h-8 w-8 mx-auto mb-2" />
                        <p className="text-xs">Pending</p>
                      </div>
                    )}
                    
                    {image.status === 'uploading' && (
                      <div className="text-white text-center w-full px-4">
                        <Loader2 className="h-8 w-8 mx-auto mb-2 animate-spin" />
                        <p className="text-xs mb-2">Uploading...</p>
                        <Progress value={image.progress} className="w-full" />
                      </div>
                    )}
                    
                    {image.status === 'success' && (
                      <div className="text-white text-center">
                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-2">
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <p className="text-xs">Uploaded</p>
                      </div>
                    )}
                    
                    {image.status === 'error' && (
                      <div className="text-white text-center">
                        <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-2">
                          <X className="h-4 w-4" />
                        </div>
                        <p className="text-xs">Error</p>
                      </div>
                    )}
                  </div>

                  {/* Remove Button */}
                  <Button
                    variant="destructive"
                    size="sm"
                    className="absolute top-2 right-2 h-8 w-8 p-0"
                    onClick={() => removeImage(image.id)}
                    disabled={disabled}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="p-2">
                  <p className="text-xs text-muted-foreground truncate">
                    {image.file.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {(image.file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}