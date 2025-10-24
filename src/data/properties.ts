import type { Property } from '@/types/property';
import { propertyApi, type PropertyFilters } from '@/api/propertyApi';

export async function fetchProperties(params: PropertyFilters = {}): Promise<Property[]> {
  try {
    const response = await propertyApi.list(params);
    return response.results;
  } catch (err) {
    console.error('Error fetching properties:', err);
    return [];
  }
}

export async function fetchProperty(id: string | number): Promise<Property | null> {
  try {
    const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
    const response = await propertyApi.get(numericId);
    return response;
  } catch (err) {
    console.error('Error fetching property:', err);
    return null;
  }
}