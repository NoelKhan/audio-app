import { apiClient, setToken, removeToken } from '../lib/apiClient';

export interface User {
  _id: string;
  username: string;
  email: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  success: boolean;
  data: {
    _id: string;
    username: string;
    email: string;
    token: string;
  };
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export const authService = {
  async register(data: RegisterData, signal?: AbortSignal): Promise<User> {
    const response = await apiClient.post<AuthResponse>('/api/auth/register', data, { signal });
    if (response.data.token) {
      setToken(response.data.token);
    }
    return {
      _id: response.data._id,
      username: response.data.username,
      email: response.data.email,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  },

  async login(data: LoginData, signal?: AbortSignal): Promise<User> {
    const response = await apiClient.post<AuthResponse>('/api/auth/login', data, { signal });
    if (response.data.token) {
      setToken(response.data.token);
    }
    return {
      _id: response.data._id,
      username: response.data.username,
      email: response.data.email,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  },

  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get<{ success: boolean; data: User }>('/api/auth/me');
    return response.data;
  },

  /** Signs out here at once. The server is told too, but an answer is not needed: without one the login runs out by itself. */
  logout(): void {
    // The request reads the saved login before it waits for anything, so this must come before removing it.
    apiClient.post('/api/auth/logout', undefined, { keepalive: true }).catch(() => undefined);
    removeToken();
  },
};
