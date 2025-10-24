import api from '../api/axios';

export interface Payment {
  id: number;
  user: {
    id: number;
    username: string;
    email: string;
  };
  property?: {
    id: number;
    title: string;
  };
  method: 'mpesa' | 'stripe';
  amount: string;
  status: 'pending' | 'success' | 'failed';
  transaction_id?: string;
  created_at: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  description: string;
  features: string[];
  duration: number;
}

export const paymentsAPI = {
  // List all payments (filtered by user role)
  async getPayments(): Promise<Payment[]> {
    const response = await api.get('/payments/');
    return response.data;
  },

  // Get subscription plans
  async getSubscriptionPlans(): Promise<Record<string, SubscriptionPlan>> {
    const response = await api.get('/payments/subscription/');
    return response.data;
  },

  // Subscribe to a plan using M-Pesa
  async subscribeWithMpesa(plan: 'monthly' | 'annual', payload: { phone: string }) {
    const response = await api.post('/payments/subscription/mpesa/', {
      plan,
      ...payload,
    });
    return response;
  },

  // Initiate M-Pesa STK push for property payment
  async initiateSTKPush(propertyId: number, payload: { phone: string; amount: number }) {
    const response = await api.post(`/mpesa/stk/${propertyId}/`, payload);
    return response;
  },

  // Get payment status
  async getPaymentStatus(paymentId: string | number) {
    const response = await api.get(`/status/${paymentId}/`);
    return response;
  }
};
