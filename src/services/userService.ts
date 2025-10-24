import api from '../api/axios';

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  date_joined: string;
  last_login?: string;
  profile?: {
    name: string;
    phone_number: string;
    address: string;
    image?: string;
    code: string;
    created_at: string;
  };
  agent_profile?: {
    agency_name: string;
    phone: string;
    verified: boolean;
    subscription_active: boolean;
    subscription_expires?: string;
  };
  role: string;
  groups: string[];
}

export interface UserProfile {
  id: number;
  user: string;
  name: string;
  phone_number: string;
  address: string;
  image?: string;
  code: string;
  created_at: string;
}

export interface AgentProfile {
  id: number;
  user: string;
  user_email: string;
  user_username: string;
  agency_name: string;
  phone: string;
  verified: boolean;
  subscription_active: boolean;
  subscription_expires?: string;
}

export interface UserStats {
  total_users: number;
  active_users: number;
  agents: number;
  admins: number;
  users_with_profiles: number;
  recent_signups: number;
  monthly_signups: Array<{
    month: string;
    count: number;
  }>;
}

export const userService = {
  // Get all users (admin only)
  async getUsers(filters: { role?: string; search?: string } = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, value);
    });

    const response = await api.get(`/user_management/users/?${params.toString()}`);
    return response.data;
  },

  // Get single user (admin only)
  async getUser(id: number) {
    const response = await api.get(`/user_management/users/${id}/`);
    return response.data;
  },

  // Toggle agent status (admin only)
  async toggleAgentStatus(userId: number) {
    const response = await api.post(`/user_management/users/${userId}/toggle_agent_status/`);
    return response.data;
  },

  // Toggle active status (admin only)
  async toggleActiveStatus(userId: number) {
    const response = await api.post(`/user_management/users/${userId}/toggle_active_status/`);
    return response.data;
  },

  // Get user statistics (admin only)
  async getUserStats() {
    const response = await api.get('/user_management/users/stats/');
    return response.data;
  },

  // Get current user profile
  async getProfile() {
    const response = await api.get('/user_management/profiles/');
    return response.data;
  },

  // Update user profile
  async updateProfile(profileData: Partial<UserProfile>) {
    const response = await api.put('/user_management/profiles/', profileData);
    return response.data;
  },

  // Get agent profiles
  async getAgentProfiles() {
    const response = await api.get('/user_management/agent-profiles/');
    return response.data;
  },

  // Get single agent profile
  async getAgentProfile(id: number) {
    const response = await api.get(`/user_management/agent-profiles/${id}/`);
    return response.data;
  },

  // Update agent profile
  async updateAgentProfile(profileData: Partial<AgentProfile>) {
    const response = await api.put('/user_management/agent-profiles/', profileData);
    return response.data;
  },

  // Verify agent (admin only)
  async verifyAgent(agentId: number) {
    const response = await api.post(`/user_management/agent-profiles/${agentId}/verify_agent/`);
    return response.data;
  },

  // Activate agent subscription (admin only)
  async activateSubscription(agentId: number) {
    const response = await api.post(`/user_management/agent-profiles/${agentId}/activate_subscription/`);
    return response.data;
  },
};

