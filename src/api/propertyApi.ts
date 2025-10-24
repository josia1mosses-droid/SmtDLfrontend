import { api } from './api';
import type { Property } from '@/types/property';

export interface PropertyFilters {
  city?: string;
  status?: 'Rent' | 'Sale' | 'Buy';
  type?: 'House' | 'Apartment' | 'Office' | 'Land' | 'Villa' | 'Shop' | 'Warehouse';
  min_price?: number;
  max_price?: number;
  featured?: boolean;
  search?: string;
  page?: number;
  page_size?: number;
  ordering?: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface CreatePropertyData extends Omit<Property, 'id' | 'owner' | 'created_at' | 'updated_at' | 'ImagesProperty' | 'ImageFloorProperty' | 'Features_Property' | 'agent'> {
  ImagesProperty?: File[];
  ImageFloorProperty?: File[];
  Features_Property?: string[];
}

export const propertyApi = {
  list: async (filters: PropertyFilters = {}): Promise<PaginatedResponse<Property>> => {
    const response = await api.get('/properties/', { params: filters });
    return response.data;
  },

  get: async (id: number): Promise<Property> => {
    const response = await api.get(`/properties/${id}/`);
    return response.data;
  },

  create: async (data: FormData): Promise<Property> => {
    const response = await api.post('/properties/create/', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  update: async (id: number, data: Partial<Property>): Promise<Property> => {
    const response = await api.patch(`/properties/${id}/`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/properties/${id}/`);
  },

  prepareCreateData: (data: CreatePropertyData): FormData => {
    const formData = new FormData();

    // Add basic property data
    Object.entries(data).forEach(([key, value]) => {
      if (key !== 'ImagesProperty' && key !== 'ImageFloorProperty' && key !== 'Features_Property') {
        if (value !== null && value !== undefined) {
          formData.append(key, value.toString());
        }
      }
    });

    // Add gallery images
    if (data.ImagesProperty) {
      data.ImagesProperty.forEach((file) => {
        formData.append('ImagesProperty', file);
      });
    }

    // Add floor plan images
    if (data.ImageFloorProperty) {
      data.ImageFloorProperty.forEach((file) => {
        formData.append('ImageFloorProperty', file);
      });
    }

    // Add features
    if (data.Features_Property) {
      data.Features_Property.forEach((feature) => {
        formData.append('Features_Property', feature);
      });
    }

    return formData;
  },
};