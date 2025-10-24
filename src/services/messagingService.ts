import api from '../api/axios';

export interface Conversation {
  id: number;
  participants: number[];
  other_participant?: {
    id: number;
    username: string;
    email: string;
    role: string;
    avatar?: string;
  };
  property?: number;
  property_title?: string;
  last_message?: {
    id: number;
    content: string;
    sender_id: number;
    sender_name: string;
    created_at: string;
    is_read: boolean;
  };
  unread_count: number;
  created_at: string;
  updated_at: string;
  is_active: boolean;
}

export interface Message {
  id: number;
  sender: number;
  sender_name: string;
  sender_role: string;
  sender_avatar?: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface StartConversationData {
  user_id: number;
  property_id?: number;
}

export const messagingService = {
  // Get all conversations for current user
  async getConversations() {
    const response = await api.get('/messaging/conversations/');
    return response.data;
  },

  // Get single conversation
  async getConversation(id: number) {
    const response = await api.get(`/messaging/conversations/${id}/`);
    return response.data;
  },

  // Get messages in a conversation
  async getMessages(conversationId: number) {
    const response = await api.get(`/messaging/conversations/${conversationId}/messages/`);
    return response.data;
  },

  // Send message in a conversation
  async sendMessage(conversationId: number, content: string) {
    const response = await api.post(`/messaging/conversations/${conversationId}/send_message/`, {
      content,
    });
    return response.data;
  },

  // Start new conversation
  async startConversation(data: StartConversationData) {
    const response = await api.post('/messaging/conversations/start_conversation/', data);
    return response.data;
  },

  // Get unread message count
  async getUnreadCount() {
    const response = await api.get('/messaging/conversations/unread_count/');
    return response.data;
  },

  // Mark message as read
  async markMessageAsRead(messageId: number) {
    const response = await api.post(`/messaging/messages/${messageId}/mark_read/`);
    return response.data;
  },
};

