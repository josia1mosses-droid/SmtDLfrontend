export interface Property {
  id: number;
  title: string;
  description: string;
  price: string;
  status: string;
  sku?: number;
  type: string;
  bathroom?: number;
  bathrooms: number;
  bedroom?: number;
  bedrooms: number;
  area: string;
  area_m2?: number;
  parking?: boolean;
  year_built?: string;
  city?: string;
  location: string;
  image: string;
  main_image_url?: string | null;
  date?: string;
  listedDate: string;
  agent: {
    name: string;
    phone: string;
    rating: number;
  };
}

export interface AppUser {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  trialEndsAt?: string;
  subscriptionActive?: boolean;
  role?: string;
  status?: string;
  groups?: string[];
  profile?: any;
}

export interface AgentAnalytics {
  totalListings: number;
  totalViews: number;
  averagePrice: number;
  listingsByStatus: {
    sale: number;
    rent: number;
    buy: number;
  };
  monthlyViews: Array<{
    month: string;
    views: number;
    inquiries: number;
    earnings: number;
  }>;
  conversionRate: number;
  avgResponseTime: number;
  featuredListings: number;
}

export interface Payment {
  id: number;
  agent: string;
  plan: string;
  amount: number;
  date: string;
  status: string;
}

export interface SubscriptionPlan {
  id: number;
  name: string;
  price: number;
  interval: 'monthly' | 'annual';
}

export interface PropertyImage {
  id: number;
  Image: string;
  caption?: string;
}

export interface PropertyFloorPlan {
  id: number;
  Image: string;
}

export interface PropertyFeature {
  id: number;
  features: string;
}

export interface PropertyAgent {
  id: number;
  username: string;
  name: string | null;
  phone: string | null;
}