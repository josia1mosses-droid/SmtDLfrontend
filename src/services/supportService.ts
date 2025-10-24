import api from '../api/axios';

export interface SupportTicket {
  id: string;
  ticket_number: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  user: number;
  user_name: string;
  user_email: string;
  assigned_to?: number;
  assigned_to_name?: string;
  admin_reply?: string;
  user_reply?: string;
  created_at: string;
  updated_at: string;
  closed_at?: string;
  replies: TicketReply[];
  reply_count: number;
}

export interface TicketReply {
  id: number;
  user: number;
  user_name: string;
  user_role: string;
  message: string;
  is_admin_reply: boolean;
  created_at: string;
}

export interface CreateTicketData {
  title: string;
  description: string;
  category: string;
  priority: string;
}

export const supportService = {
  // Get all tickets for current user
  async getTickets() {
    const response = await api.get('/support/tickets/');
    return response.data;
  },

  // Get single ticket
  async getTicket(id: string) {
    const response = await api.get(`/support/tickets/${id}/`);
    return response.data;
  },

  // Create new ticket
  async createTicket(ticketData: CreateTicketData) {
    const response = await api.post('/support/tickets/', ticketData);
    return response.data;
  },

  // Reply to ticket
  async replyToTicket(ticketId: string, message: string) {
    const response = await api.post(`/support/tickets/${ticketId}/reply/`, {
      message,
    });
    return response.data;
  },

  // Get support statistics (admin only)
  async getStats() {
    const response = await api.get('/support/tickets/stats/');
    return response.data;
  },

  // Assign ticket (admin only)
  async assignTicket(ticketId: string, assignedTo: number) {
    const response = await api.post(`/support/tickets/${ticketId}/assign/`, {
      assigned_to: assignedTo,
    });
    return response.data;
  },

  // Close ticket (admin only)
  async closeTicket(ticketId: string) {
    const response = await api.post(`/support/tickets/${ticketId}/close/`);
    return response.data;
  },
};

