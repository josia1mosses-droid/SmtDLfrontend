import { api } from './api';

export interface TokenPair {
  access: string;
  refresh: string;
}

export const authApi = {
  login: async (usernameOrEmail: string, password: string): Promise<TokenPair> => {
    const payload: any = { password };
    // decide whether it's email
    if (usernameOrEmail.includes('@')) payload.email = usernameOrEmail;
    else payload.username = usernameOrEmail;

    try {
      const tokenRes = await api.post('/token/', payload);
      const { access, refresh } = tokenRes.data;
      if (access) localStorage.setItem('access', access);
      if (refresh) localStorage.setItem('refresh', refresh);
      return { access, refresh };
    } catch (err) {
      // bubble up error
      throw err;
    }
  },

  register: async (username: string, email: string, password1: string, password2: string) => {
    const res = await api.post('/auth/register/', { username, email, password1, password2 });
    return res.data;
  },

  refresh: async () => {
    const refresh = localStorage.getItem('refresh');
    if (!refresh) throw new Error('No refresh token');
    const res = await api.post('/token/refresh/', { refresh });
    const access = res.data?.access;
    if (access) localStorage.setItem('access', access);
    return access;
  },

  me: async () => {
    const res = await api.get('/me/');
    return res.data;
  },

  logout: async () => {
    // clear local tokens and call session logout endpoint if available
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    try {
      await api.post('/auth/logout/');
    } catch (err) {
      // ignore
    }
  }
};
