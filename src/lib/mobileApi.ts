import axios, { type InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL, assertPublicApiPath, isSupportedCategory, resolveMediaUrl } from './config';
import { CookieJar } from './cookieJar';
import {
  ApiError, apiErrorFrom, normalizeListing, normalizeStory, toNumber, unwrap,
} from './apiHelpers';
import type {
  CheckoutDraft, Conversation, CurrentUser, FilterOptions, Listing, ListingPackage,
  ListingPayload, LocalAsset, Message, PaginatedResponse, Payment, PublicUser,
  Review, SearchResult, SponsoredAd, Story, StoryMedia,
} from './types';

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  withCredentials: true,
  headers: { Accept: 'application/json' },
});

client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  assertPublicApiPath(String(config.url || ''));
  const isMultipart = typeof FormData !== 'undefined' && config.data instanceof FormData;
  if (config.data != null && !isMultipart && !config.headers['Content-Type']) {
    config.headers['Content-Type'] = 'application/json';
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(apiErrorFrom(error)),
);

function asArray(payload: any): any[] {
  const value = unwrap<any>(payload);
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  return [];
}

function normalizeUser(payload: any): CurrentUser {
  const raw = payload?.user || unwrap<any>(payload)?.user || unwrap<any>(payload);
  if (raw?.role === 'admin') {
    throw new ApiError('Administrator accounts must use the SLbooking website portal.', 403, 'ADMIN_WEB_ONLY');
  }
  return {
    ...raw,
    role: 'user',
    isVerified: Boolean(raw?.isVerified ?? raw?.is_verified),
    avatar: resolveMediaUrl(raw?.avatar),
    joinedDate: raw?.joinedDate ?? raw?.joined_date,
  };
}

async function rejectAdminSession(payload: any): Promise<CurrentUser> {
  try {
    return normalizeUser(payload);
  } catch (error) {
    if (error instanceof ApiError && error.code === 'ADMIN_WEB_ONLY') {
      try { await client.post('/api/auth/logout'); } catch {}
      await CookieJar.clearSession();
    }
    throw error;
  }
}

function multipart(asset: LocalAsset, field: string): FormData {
  const form = new FormData();
  form.append(field, {
    uri: asset.uri,
    name: asset.name,
    type: asset.type,
  } as any);
  return form;
}

function normalizeAd(raw: any): SponsoredAd {
  return {
    ...raw,
    image_url: resolveMediaUrl(raw.image_url || raw.ad_media_url) || '',
    amount_lkr: raw.amount_lkr == null ? null : toNumber(raw.amount_lkr),
    duration_days: raw.duration_days == null ? null : toNumber(raw.duration_days),
  };
}

export const api = {
  session: {
    loadCookieJar: () => CookieJar.load(),
  },

  auth: {
    async login(email: string, password: string) {
      const { data } = await client.post('/api/auth/login', { email, password });
      await CookieJar.persist();
      await rejectAdminSession(data);
      const me = await client.get('/api/auth/me');
      return { user: await rejectAdminSession(me.data) };
    },
    async register(name: string, email: string, password: string, phone: string) {
      const { data } = await client.post('/api/auth/register', { name, email, password, phone });
      await CookieJar.persist();
      await rejectAdminSession(data);
      const me = await client.get('/api/auth/me');
      return { user: await rejectAdminSession(me.data) };
    },
    async me() {
      const { data } = await client.get('/api/auth/me');
      return rejectAdminSession(data);
    },
    async logout() {
      try { await client.post('/api/auth/logout'); } finally { await CookieJar.clearSession(); }
    },
    async verifyEmailResend() {
      const { data } = await client.post('/api/auth/verify-email');
      return data;
    },
    async verifyEmailConfirm(code: string) {
      const { data } = await client.post('/api/auth/verify-email/confirm', { code });
      return data;
    },
    async resetPassword(email: string) {
      const { data } = await client.post('/api/auth/reset-password', { email });
      return data;
    },
    async confirmResetPassword(password: string) {
      const { data } = await client.post('/api/auth/reset-password/confirm', { password });
      return data;
    },
    oauthReady: false,
  },

  users: {
    async getProfile(id: string) {
      const { data } = await client.get(`/api/users/${encodeURIComponent(id)}`);
      const raw = unwrap<any>(data);
      return {
        ...raw,
        avatar: resolveMediaUrl(raw.avatar),
        joinedDate: raw.joinedDate ?? raw.joined_date,
      } as PublicUser;
    },
    async search(query: string) {
      if (query.trim().length < 2) return [] as PublicUser[];
      const { data } = await client.get('/api/users/search', { params: { q: query.trim() } });
      return asArray(data).map((raw) => ({ ...raw, avatar: resolveMediaUrl(raw.avatar) })) as PublicUser[];
    },
    async updateMe(updates: Partial<Pick<CurrentUser, 'name' | 'phone' | 'location' | 'bio' | 'avatar'>>) {
      const { data } = await client.patch('/api/users/me', updates);
      return normalizeUser(data);
    },
  },

  listings: {
    async getAll(filters: FilterOptions = {}): Promise<PaginatedResponse<Listing>> {
      const params: Record<string, string | number | boolean> = {
        status: 'active',
        page: Math.max(1, Number(filters.page || 1)),
        limit: Math.min(50, Math.max(1, Number(filters.limit || 20))),
      };
      if (filters.category && isSupportedCategory(filters.category)) params.category = filters.category;
      if (filters.district) params.district = filters.district;
      if (filters.q) params.q = filters.q;
      if (filters.user_id) params.user_id = filters.user_id;
      if (filters.featured != null) params.featured = filters.featured;
      for (const key of ['property_type', 'bedrooms', 'furnished', 'land_type', 'service_type', 'business_type', 'min_price', 'max_price'] as const) {
        const value = filters[key];
        if (value !== undefined && value !== '') params[key] = value as any;
      }
      const { data } = await client.get('/api/listings', { params });
      const rawData = Array.isArray(data?.data) ? data.data : asArray(data);
      const listings = rawData
        .filter((raw: any) => isSupportedCategory(raw?.category))
        .map(normalizeListing);
      const rawMeta = data?.meta || {};
      return {
        data: listings,
        meta: {
          page: toNumber(rawMeta.page, Number(params.page)),
          limit: toNumber(rawMeta.limit, Number(params.limit)),
          total: toNumber(rawMeta.total, listings.length),
          pages: toNumber(rawMeta.pages, listings.length ? 1 : 0),
        },
      };
    },
    async getMine(userId: string): Promise<PaginatedResponse<Listing>> {
      const { data } = await client.get('/api/listings', {
        params: { user_id: userId, status: 'all', page: 1, limit: 50 },
      });
      const listings = (Array.isArray(data?.data) ? data.data : asArray(data))
        .filter((raw: any) => isSupportedCategory(raw?.category))
        .map(normalizeListing);
      return { data: listings, meta: data?.meta || { page: 1, limit: 50, total: listings.length, pages: 1 } };
    },
    async getById(id: string) {
      const { data } = await client.get(`/api/listings/${encodeURIComponent(id)}`);
      return normalizeListing(unwrap<any>(data));
    },
    async create(payload: ListingPayload) {
      if (!isSupportedCategory(payload.category)) throw new ApiError('Choose a supported listing category.');
      const { data } = await client.post('/api/listings', payload);
      return normalizeListing(unwrap<any>(data));
    },
    async update(id: string, updates: Partial<ListingPayload>) {
      const safe = { ...updates } as Record<string, unknown>;
      delete safe.status;
      delete safe.is_featured;
      delete safe.user_id;
      delete safe.created_by_admin;
      const { data } = await client.patch(`/api/listings/${encodeURIComponent(id)}`, safe);
      return normalizeListing(unwrap<any>(data));
    },
    async delete(id: string) {
      await client.delete(`/api/listings/${encodeURIComponent(id)}`);
    },
    async search(query: string, filters: Pick<FilterOptions, 'category' | 'district'> = {}) {
      const { data } = await client.get('/api/search', {
        params: { q: query.trim(), category: filters.category, district: filters.district, limit: 20 },
      });
      return asArray(data)
        .filter((raw) => isSupportedCategory(raw?.category))
        .map((raw) => ({
          ...raw,
          price: toNumber(raw.price),
          rank: toNumber(raw.rank),
          image: resolveMediaUrl(raw.image) || null,
        })) as SearchResult[];
    },
    async autocomplete(query: string, filters: Pick<FilterOptions, 'category' | 'district'> = {}) {
      if (query.trim().length < 2) return [] as SearchResult[];
      const { data } = await client.get('/api/search', {
        params: { q: query.trim(), category: filters.category, district: filters.district, autocomplete: true, limit: 10 },
      });
      return asArray(data)
        .filter((raw) => isSupportedCategory(raw?.category))
        .map((raw) => ({ ...raw, price: toNumber(raw.price), rank: toNumber(raw.rank), image: resolveMediaUrl(raw.image) || null })) as SearchResult[];
    },
  },

  reviews: {
    async create(listing_id: string, rating: number, comment: string) {
      const { data } = await client.post('/api/reviews', { listing_id, rating, comment });
      const review = unwrap<Review>(data);
      return { ...review, rating: toNumber(review.rating), reviewer_avatar: resolveMediaUrl(review.reviewer_avatar) } as Review;
    },
    async delete(id: string) { await client.delete(`/api/reviews/${encodeURIComponent(id)}`); },
  },

  likes: {
    async getAll() { return asArray((await client.get('/api/likes')).data).filter((raw) => isSupportedCategory(raw?.category)).map(normalizeListing); },
    async toggle(listing_id: string) { return unwrap<{ liked: boolean }>((await client.post('/api/likes', { listing_id })).data); },
  },

  conversations: {
    async getAll() { return asArray((await client.get('/api/conversations')).data) as Conversation[]; },
    async create(other_user_id: string, listing_id?: string) {
      return unwrap<Conversation>((await client.post('/api/conversations', { other_user_id, listing_id })).data);
    },
    async getMessages(id: string, options: { before?: string; since?: string; limit?: number } | string = {}) {
      const params = typeof options === 'string' ? { since: options, limit: 100 } : { ...options, limit: Math.min(100, Math.max(1, options.limit || 100)) };
      return asArray((await client.get(`/api/conversations/${encodeURIComponent(id)}/messages`, { params })).data) as Message[];
    },
    async sendMessage(id: string, body = '', attachment_url?: string) {
      return unwrap<Message>((await client.post(`/api/conversations/${encodeURIComponent(id)}/messages`, { body, attachment_url })).data);
    },
  },

  packages: {
    async getAll() {
      return asArray((await client.get('/api/packages')).data).map((raw) => ({
        ...raw, duration_days: toNumber(raw.duration_days), price_lkr: toNumber(raw.price_lkr),
      })) as ListingPackage[];
    },
  },

  payments: {
    async getAll() {
      return asArray((await client.get('/api/payments')).data).map((raw) => ({
        ...raw, amount_lkr: toNumber(raw.amount_lkr), duration_days: raw.duration_days == null ? null : toNumber(raw.duration_days),
      })) as Payment[];
    },
    async create(payload: {
      listing_id?: string; amount_lkr: number; payment_method: 'bank_transfer'; slip_url: string;
      ad_duration: number; package_id?: string; ad_name?: string; ad_media_url?: string; ad_type?: 'image' | 'video';
    }) {
      return unwrap<Payment>((await client.post('/api/payments', payload)).data);
    },
  },

  stories: {
    async getAll(params: { category?: string; limit?: number; offset?: number } = {}) {
      return asArray((await client.get('/api/stories', { params })).data).map(normalizeStory);
    },
    async create(payload: { title: string; description: string; category: string; media_urls: StoryMedia[] }) {
      return normalizeStory(unwrap<any>((await client.post('/api/stories', payload)).data));
    },
    async delete(id: string) { await client.delete(`/api/stories/${encodeURIComponent(id)}`); },
    async vote(id: string, vote: 'up' | 'down') {
      return unwrap<{ upvotes: number; downvotes: number; user_vote: 'up' | 'down' | null }>((await client.post(`/api/stories/${encodeURIComponent(id)}/vote`, { vote })).data);
    },
    async getMyVotes(ids: string[]) {
      if (!ids.length) return {} as Record<string, 'up' | 'down'>;
      const payload = unwrap<any>((await client.get('/api/stories/my-votes', { params: { ids: ids.join(',') } })).data);
      return (payload?.votes || payload || {}) as Record<string, 'up' | 'down'>;
    },
  },

  ads: {
    async getAll() { return asArray((await client.get('/api/ads')).data).map(normalizeAd); },
    async getMine() { return asArray((await client.get('/api/ads/mine')).data).map(normalizeAd); },
    async create(payload: Pick<SponsoredAd, 'headline' | 'description' | 'image_url' | 'cta_text' | 'advertiser_name' | 'category' | 'link'>) {
      const data = unwrap<any>((await client.post('/api/ads', payload)).data);
      return { id: data.id as string };
    },
    async attachPayment(payload: { id: string; slip_url: string; payment_ref: string; amount_lkr: number; duration_days: number }) {
      return unwrap<SponsoredAd>((await client.patch('/api/ads', payload)).data);
    },
  },

  upload: {
    async presign(filename: string, contentType: string, context: 'listing' | 'avatar' | 'document' | 'payment_slip' | 'message') {
      return unwrap<{ upload_url: string; public_url: string; key: string; expires_in: number }>((await client.post('/api/upload/presign', { filename, contentType, context })).data);
    },
    async uploadToS3(uploadUrl: string, file: Blob, contentType: string) {
      await axios.put(uploadUrl, file, { headers: { 'Content-Type': contentType }, timeout: 60000 });
    },
    async avatar(asset: LocalAsset) {
      const raw = unwrap<any>((await client.post('/api/upload/avatar', multipart(asset, 'file'))).data);
      return resolveMediaUrl(raw.public_url) || '';
    },
    async listingImage(asset: LocalAsset) {
      const raw = unwrap<any>((await client.post('/api/upload/listing-image', multipart(asset, 'file'))).data);
      return resolveMediaUrl(raw.public_url) || '';
    },
    async receipt(asset: LocalAsset) {
      const raw = unwrap<any>((await client.post('/api/upload/receipt', multipart(asset, 'receipt'))).data);
      return resolveMediaUrl(raw.url) || '';
    },
    async message(asset: LocalAsset) {
      const raw = unwrap<any>((await client.post('/api/upload/message', multipart(asset, 'file'))).data);
      return resolveMediaUrl(raw.public_url) || '';
    },
    async storyMedia(asset: LocalAsset) {
      const raw = unwrap<any>((await client.post('/api/upload/story-media', multipart(asset, 'file'))).data);
      return { url: resolveMediaUrl(raw.public_url) || '', type: raw.type === 'video' ? 'video' : 'image' } as StoryMedia;
    },
    async adMedia(asset: LocalAsset) {
      const raw = unwrap<any>((await client.post('/api/upload/ad-media', multipart(asset, 'file'))).data);
      return resolveMediaUrl(raw.url) || '';
    },
  },
};

export type { CheckoutDraft };
export { API_BASE_URL };
export default api;
