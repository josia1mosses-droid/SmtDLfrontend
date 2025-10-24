import api from '../api/axios';

// Analytics API
export const analyticsAPI = {
  async getSummary() {
    const response = await api.get('/analytics/summary/');
    return response;
  },

  async getAgentAnalytics() {
    const response = await api.get('/analytics/agent/');
    return response;
  },

  async getPropertyStats() {
    const response = await api.get('/analytics/properties/');
    return response;
  },
};

// Listings API
export const listingsAPI = {
  async getListings() {
    // Forward to properties endpoint for canonical API
    const response = await api.get('/properties/');
    return response;
  },

  async getListing(id: number) {
    const response = await api.get(`/properties/${id}/`);
    return response;
  },

  async createListing(data: any) {
    // Backend expects the create endpoint under /properties/create/
    const response = await api.post('/properties/create/', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response;
  },

  async updateListing(id: number, data: any) {
    const response = await api.put(`/properties/${id}/`, data);
    return response;
  },

  async deleteListing(id: number) {
    const response = await api.delete(`/properties/${id}/`);
    return response;
  },
};

// Properties API
export const propertiesAPI = {
  async getProperties(filters: any = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const response = await api.get(`/properties/?${params.toString()}`);
    return response;
  },

  async getProperty(id: number) {
    const response = await api.get(`/properties/${id}/`);
    return response;
  },

  async createProperty(data: FormData) {
    const response = await api.post('/properties/create/', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response;
  },

  async updateProperty(id: number, data: any) {
    const response = await api.put(`/properties/${id}/`, data);
    return response;
  },

  async deleteProperty(id: number) {
    const response = await api.delete(`/properties/${id}/`);
    return response;
  },
};

// Auth API
export const authAPI = {
  async login(credentials: { username: string; password: string }) {
    const response = await api.post('/auth/login/', credentials);
    return response;
  },

  async logout() {
    const response = await api.post('/auth/logout/');
    return response;
  },

  async register(userData: any) {
    const response = await api.post('/auth/register/', userData);
    return response;
  },

  async getCurrentUser() {
    const response = await api.get('/me/');
    return response;
  },

  async updateProfile(profileData: any) {
    const response = await api.put('/profile/update/', profileData);
    return response;
  },
};