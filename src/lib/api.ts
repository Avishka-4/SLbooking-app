import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { Storage } from './storage';
import type {
  User, Listing, PaginatedResponse, Review, Conversation,
  Message, AdPackage, Payment, Story, FilterOptions, PublicUser,
  TutoringSubscription,
} from './types';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

let isRefreshing = false;
let refreshQueue: Array<(token: string | null) => void> = [];

const client: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: false,
});

client.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const token = await Storage.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          refreshQueue.push((token) => {
            if (token) {
              original.headers.Authorization = `Bearer ${token}`;
              resolve(client(original));
            } else {
              reject(error);
            }
          });
        });
      }
      original._retry = true;
      isRefreshing = true;
      try {
        const refreshToken = await Storage.getRefreshToken();
        if (!refreshToken) throw new Error('No refresh token');
        const { data } = await axios.post(`${BASE_URL}/api/auth/refresh`, {
          refreshToken,
        });
        const newToken = data.accessToken || data.token;
        if (newToken) {
          await Storage.setAccessToken(newToken);
          refreshQueue.forEach((cb) => cb(newToken));
          refreshQueue = [];
          original.headers.Authorization = `Bearer ${newToken}`;
          return client(original);
        }
      } catch {
        refreshQueue.forEach((cb) => cb(null));
        refreshQueue = [];
        await Storage.clearTokens();
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  }
);

export const api = {
  // Auth
  auth: {
    async login(email: string, password: string) {
      const { data } = await client.post('/api/auth/login', { email, password });
      if (data.accessToken) await Storage.setAccessToken(data.accessToken);
      if (data.refreshToken) await Storage.setRefreshToken(data.refreshToken);
      return data as { user: User; accessToken: string; refreshToken: string };
    },

    async register(name: string, email: string, password: string, phone: string) {
      const { data } = await client.post('/api/auth/register', { name, email, password, phone });
      if (data.accessToken) await Storage.setAccessToken(data.accessToken);
      if (data.refreshToken) await Storage.setRefreshToken(data.refreshToken);
      return data as { user: User; accessToken: string; refreshToken: string };
    },

    async logout() {
      try { await client.post('/api/auth/logout'); } catch {}
      await Storage.clearTokens();
    },

    async me() {
      const { data } = await client.get('/api/auth/me');
      return data as User;
    },

    async resetPassword(email: string) {
      await client.post('/api/auth/reset-password', { email });
    },

    async verifyEmailResend() {
      await client.post('/api/auth/verify-email');
    },

    async verifyEmailConfirm(code: string) {
      await client.post('/api/auth/verify-email/confirm', { code });
    },
  },

  // Users
  users: {
    async getProfile(id: string) {
      const { data } = await client.get(`/api/users/${id}`);
      return data as PublicUser;
    },

    async updateMe(updates: Partial<User> & { avatar?: string }) {
      const { data } = await client.patch('/api/users/me', updates);
      return data as User;
    },
  },

  // Listings
  listings: {
    async getAll(filters: FilterOptions = {}) {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') {
          params.append(k, String(v));
        }
      });
      const { data } = await client.get(`/api/listings?${params.toString()}`);
      return data as PaginatedResponse<Listing>;
    },

    async getById(id: string) {
      const { data } = await client.get(`/api/listings/${id}`);
      return data as Listing;
    },

    async create(listing: Record<string, unknown>) {
      const { data } = await client.post('/api/listings', listing);
      return data as Listing;
    },

    async update(id: string, updates: Record<string, unknown>) {
      const { data } = await client.patch(`/api/listings/${id}`, updates);
      return data as Listing;
    },

    async delete(id: string) {
      await client.delete(`/api/listings/${id}`);
    },

    async search(q: string, filters: Partial<FilterOptions> = {}) {
      const params = new URLSearchParams({ q, ...filters as Record<string, string> });
      const { data } = await client.get(`/api/search?${params.toString()}`);
      return data as Listing[];
    },

    async autocomplete(q: string) {
      const { data } = await client.get(`/api/search?q=${encodeURIComponent(q)}&autocomplete=true`);
      return data as Array<{ id: string; title: string; category: string }>;
    },
  },

  // Reviews
  reviews: {
    async create(listing_id: string, rating: number, comment: string) {
      const { data } = await client.post('/api/reviews', { listing_id, rating, comment });
      return data as Review;
    },

    async delete(id: string) {
      await client.delete(`/api/reviews/${id}`);
    },
  },

  // Likes
  likes: {
    async getAll() {
      const { data } = await client.get('/api/likes');
      return data as Listing[];
    },

    async toggle(listing_id: string) {
      const { data } = await client.post('/api/likes', { listing_id });
      return data as { liked: boolean };
    },
  },

  // Conversations & Messages
  conversations: {
    async getAll() {
      const { data } = await client.get('/api/conversations');
      return data as Conversation[];
    },

    async create(other_user_id: string, listing_id?: string) {
      const { data } = await client.post('/api/conversations', { other_user_id, listing_id });
      return data as Conversation;
    },

    async getMessages(id: string, since?: string) {
      const url = since
        ? `/api/conversations/${id}/messages?since=${since}`
        : `/api/conversations/${id}/messages`;
      const { data } = await client.get(url);
      return data as Message[];
    },

    async sendMessage(id: string, body?: string, attachment_url?: string) {
      const { data } = await client.post(`/api/conversations/${id}/messages`, {
        body,
        attachment_url,
      });
      return data as Message;
    },
  },

  // Packages
  packages: {
    async getAll() {
      const { data } = await client.get('/api/packages');
      return data as AdPackage[];
    },
  },

  // Payments
  payments: {
    async getAll() {
      const { data } = await client.get('/api/payments');
      return data as Payment[];
    },

    async create(payload: {
      listing_id?: string;
      package_id?: string;
      amount_lkr: number;
      payment_method?: string;
      payment_ref?: string;
      slip_url?: string;
      ad_name?: string;
      ad_media_url?: string;
      ad_type?: string;
      ad_duration?: number;
    }) {
      const { data } = await client.post('/api/payments', payload);
      return data as Payment;
    },
  },

  // Stories
  stories: {
    async getAll(params: { category?: string; limit?: number; offset?: number } = {}) {
      const qs = new URLSearchParams(params as Record<string, string>).toString();
      const { data } = await client.get(`/api/stories?${qs}`);
      return data as Story[];
    },

    async create(payload: {
      title: string;
      description: string;
      category: string;
      media_urls: Array<{ url: string; type: 'image' | 'video' }>;
    }) {
      const { data } = await client.post('/api/stories', payload);
      return data as Story;
    },

    async delete(id: string) {
      await client.delete(`/api/stories/${id}`);
    },

    async vote(id: string, vote: 'up' | 'down') {
      const { data } = await client.post(`/api/stories/${id}/vote`, { vote });
      return data;
    },

    async getMyVotes() {
      const { data } = await client.get('/api/stories/my-votes');
      return data as Record<string, 'up' | 'down'>;
    },
  },

  // Upload
  upload: {
    async presign(filename: string, contentType: string, context: string) {
      const { data } = await client.post('/api/upload/presign', {
        filename,
        contentType,
        context,
      });
      return data as { upload_url: string; public_url: string; key: string };
    },

    async uploadToS3(uploadUrl: string, file: Blob, contentType: string) {
      await axios.put(uploadUrl, file, {
        headers: { 'Content-Type': contentType },
      });
    },
  },

  // Tutoring subscriptions
  tutoring: {
    async getMySubscriptions() {
      const { data } = await client.get('/api/tutoring/subscriptions');
      return data as TutoringSubscription[];
    },
  },
};

export default api;
