import { api } from './api';

export interface AgentAnalytics {
  totalListings: number;
  totalViews: number;
  averagePrice: number;
  listingsByStatus: {
    sale: number;
    rent: number;
    buy: number;
  };
  monthlyViews: {
    month: string;
    views: number;
  }[];
  topPerformingListings: {
    id: number;
    title: string;
    views: number;
    price: number;
  }[];
}

export interface PropertyStats {
  totalProperties: number;
  averagePrice: number;
  priceRange: {
    min: number;
    max: number;
  };
}

export interface AnalyticsSummary {
  totalProperties: number;
  totalUsers: number;
  totalAgents: number;
  propertiesByStatus: {
    sale: number;
    rent: number;
    buy: number;
  };
  propertiesByType: {
    house: number;
    apartment: number;
    office: number;
    land: number;
    villa: number;
    shop: number;
    warehouse: number;
  };
  monthlyStats: {
    month: string;
    properties: number;
    views: number;
  }[];
  topCities: {
    city: string;
    count: number;
  }[];
  recentActivity: {
    id: number;
    type: string;
    description: string;
    timestamp: string;
  }[];
}

export const analyticsApi = {
  getAgentAnalytics: async (): Promise<AgentAnalytics> => {
    const response = await api.get('/analytics/agent/');
    return response.data;
  },

  getPropertyStats: async (): Promise<PropertyStats> => {
    const response = await api.get('/analytics/properties/');
    return response.data;
  },

  getAnalyticsSummary: async (): Promise<AnalyticsSummary> => {
    const response = await api.get('/analytics/summary/');
    return response.data;
  },
};