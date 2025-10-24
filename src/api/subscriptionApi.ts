import { api } from './api';

export interface SubscriptionPlan {
  id: number;
  name: string;
  description: string;
  price: number;
  interval: 'monthly' | 'annual';
  features: string[];
  popular?: boolean;
}

export interface Subscription {
  id: number;
  userId: number;
  planId: number;
  plan: SubscriptionPlan;
  status: 'active' | 'cancelled' | 'expired';
  startDate: string;
  endDate: string;
  trialEndsAt: string | null;
}

export interface CreateSubscriptionDto {
  planId: number;
  interval: 'monthly' | 'annual';
  paymentMethod: 'mpesa' | 'card';
  paymentDetails: any;
}

export const subscriptionApi = {
  getPlans: async (): Promise<SubscriptionPlan[]> => {
    const response = await api.get('/subscription-plans/');
    return response.data;
  },

  getCurrentSubscription: async (): Promise<Subscription | null> => {
    const response = await api.get('/subscription/current/');
    return response.data;
  },

  createSubscription: async (data: CreateSubscriptionDto): Promise<Subscription> => {
    const response = await api.post('/subscription/', data);
    return response.data;
  },

  cancelSubscription: async (): Promise<void> => {
    await api.post('/subscription/cancel/');
  },
};