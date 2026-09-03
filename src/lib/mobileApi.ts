import axios, { type InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL, assertPublicApiPath, isSupportedCategory, resolveMediaUrl } from './config';
import { CookieJar } from './cookieJar';
import {
  ApiError, apiErrorFrom, normalizeConversation, normalizeListing, normalizeMessage,
  normalizeStory, toNumber, unwrap,
} from './apiHelpers';
import type {
  CheckoutDraft, CurrentUser, FilterOptions, Listing, ListingPackage,
  ListingPayload, LocalAsset, PaginatedResponse, Payment, PublicUser,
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
    avatar: resolveMediaUrl(raw?.avatar ?? raw?.avatar_url),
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

const MIME_BY_EXTENSION: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  pdf: 'application/pdf',
  mp4: 'video/mp4',
  mov: 'video/quicktime',
  webm: 'video/webm',
  avi: 'video/x-msvideo',
};

function uploadContentType(asset: LocalAsset): string {
  const supplied = asset.type?.toLowerCase().split(';')[0].trim();
  if (supplied && supplied !== 'application/octet-stream') {
    return supplied === 'image/jpg' ? 'image/jpeg' : supplied;
  }
  const extension = (asset.name || asset.uri)
    .split(/[?#]/)[0]
    .match(/\.([a-z0-9]+)$/i)?.[1]
    ?.toLowerCase();
  return (extension && MIME_BY_EXTENSION[extension]) || supplied || 'application/octet-stream';
}

function multipart(asset: LocalAsset, field: string): FormData {
  const form = new FormData();
  if (asset.file) {
    form.append(field, asset.file, asset.name);
  } else {
    form.append(field, {
      uri: asset.uri,
      name: asset.name,
      type: uploadContentType(asset),
    } as any);
  }
  return form;
}

async function uploadMultipart(
  endpoint: string,
  asset: LocalAsset,
  field: string,
  timeout: number,
  onProgress?: (progress: number) => void,
): Promise<any> {
  // Each website upload route validates the file and writes it to the shared
  // S3 bucket. Let React Native/Axios create the multipart boundary.
  const { data } = await client.post(endpoint, multipart(asset, field), {
    timeout,
    onUploadProgress: (event) => {
      if (!onProgress || !event.total || event.total <= 0) return;
      onProgress(Math.min(99, Math.round((event.loaded / event.total) * 100)));
    },
  });
  onProgress?.(100);
  return unwrap<any>(data);
}

function uploadedUrl(raw: any, field: 'public_url' | 'url', label: string): string {
  const value = raw?.[field];
  if (typeof value !== 'string' || !value.trim()) {
    throw new ApiError(`The ${label} upload did not return a media URL.`);
  }
  // Keep the API value unchanged when saving it in listings, profiles,
  // messages, stories, payments and ads. Normalizers resolve relative
  // /api/media URLs only when rendering them.
  return value.trim();
}

function normalizeAd(raw: any): SponsoredAd {
  return {
    ...raw,
    image_url: resolveMediaUrl(raw.image_url || raw.ad_media_url) || '',
    amount_lkr: raw.amount_lkr == null ? null : toNumber(raw.amount_lkr),
    duration_days: raw.duration_days == null ? null : toNumber(raw.duration_days),
  };
}

function isMissingSponsoredAdDurationColumn(error: unknown): boolean {
  const failure = apiErrorFrom(error);
  const message = failure.message.toLowerCase();
  const mentionsDuration = message.includes('duration_days')
    || message.includes('duration days');
  const mentionsSponsoredAds = message.includes('sponsored_ads')
    || message.includes('sponsored ads');
  return mentionsDuration
    && mentionsSponsoredAds
    && (failure.code === 'PGRST204'
      || message.includes('schema cache')
      || message.includes('column')
      || message.includes('could not find'));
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
    async exchangeGoogleCode(code: string, code_verifier: string, redirect_uri: string) {
      await client.post('/api/auth/google/mobile/exchange', {
        code,
        code_verifier,
        redirect_uri,
      });
      // The exchange response sets the same HTTP-only public-user cookies as
      // email login. Flush the native jar before asking for the complete user.
      await CookieJar.persist();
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
    oauthReady: true,
  },

  users: {
    async getProfile(id: string) {
      const { data } = await client.get(`/api/users/${encodeURIComponent(id)}`);
      const raw = unwrap<any>(data);
      return {
        ...raw,
        avatar: resolveMediaUrl(raw.avatar ?? raw.avatar_url),
        joinedDate: raw.joinedDate ?? raw.joined_date,
      } as PublicUser;
    },
    async search(query: string) {
      if (query.trim().length < 2) return [] as PublicUser[];
      const { data } = await client.get('/api/users/search', { params: { q: query.trim() } });
      return asArray(data).map((raw) => ({
        ...raw,
        avatar: resolveMediaUrl(raw.avatar ?? raw.avatar_url),
      })) as PublicUser[];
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
    async getAll() {
      return asArray((await client.get('/api/conversations')).data).map(normalizeConversation);
    },
    async create(other_user_id: string, listing_id?: string) {
      return normalizeConversation(unwrap<any>((await client.post('/api/conversations', { other_user_id, listing_id })).data));
    },
    async getMessages(id: string, options: { before?: string; since?: string; limit?: number } | string = {}) {
      const params = typeof options === 'string' ? { since: options, limit: 100 } : { ...options, limit: Math.min(100, Math.max(1, options.limit || 100)) };
      return asArray((await client.get(`/api/conversations/${encodeURIComponent(id)}/messages`, { params })).data).map(normalizeMessage);
    },
    async sendMessage(id: string, body = '', attachment_url?: string) {
      return normalizeMessage(unwrap<any>((await client.post(`/api/conversations/${encodeURIComponent(id)}/messages`, { body, attachment_url })).data));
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
      ad_duration: number; package_id?: string; payment_ref?: string; ad_name?: string;
      ad_media_url?: string; ad_type?: 'image' | 'video';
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
    async getAll() {
      // Pass status=active so the server only returns approved ads — matching
      // the website's behaviour. Filter client-side too as a safety net.
      const rows = asArray((await client.get('/api/ads', { params: { status: 'active' } })).data).map(normalizeAd);
      return rows.filter((ad) => !ad.status || ad.status === 'active');
    },
    async getMine() { return asArray((await client.get('/api/ads/mine')).data).map(normalizeAd); },
    async create(payload: Pick<SponsoredAd, 'headline' | 'description' | 'image_url' | 'cta_text' | 'advertiser_name' | 'category' | 'link'>) {
      const data = unwrap<any>((await client.post('/api/ads', payload)).data);
      if (typeof data?.id !== 'string' || !data.id.trim()) {
        throw new ApiError('The advertisement was saved without an ID. Check My Ads before trying again.');
      }
      return { id: data.id.trim() };
    },
    async attachPayment(payload: { id: string; slip_url: string; payment_ref: string; amount_lkr: number; duration_days: number }) {
      try {
        const data = unwrap<any>((await client.patch('/api/ads', payload)).data);
        if (data?.success !== true) {
          throw new ApiError('The payment was recorded, but it could not be attached to the advertisement. Try again from this screen.');
        }
        return { success: true as const, compatibilityFallback: false as const };
      } catch (error) {
        // Some deployed databases have the receipt/payment columns from
        // migration 011 but not sponsored_ads.duration_days from migration
        // 012. The payment endpoint has already stored the receipt and the
        // purchased duration in payments.duration_days, so do not turn that
        // completed payment into a failed submission (or invite a duplicate
        // payment on retry). Keep every other PATCH failure retryable.
        if (isMissingSponsoredAdDurationColumn(error)) {
          return { success: true as const, compatibilityFallback: true as const };
        }
        throw error;
      }
    },
  },

  upload: {
    async avatar(asset: LocalAsset, onProgress?: (progress: number) => void) {
      const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
      if (!allowedTypes.has(asset.type)) {
        throw new ApiError('Choose a JPG, PNG, WebP or GIF profile photo.', 400, 'AVATAR_TYPE_INVALID');
      }
      if (asset.size != null && asset.size > 2 * 1024 * 1024) {
        throw new ApiError('Profile photos can be up to 2 MB.', 400, 'AVATAR_TOO_LARGE');
      }

      try {
        const raw = await uploadMultipart('/api/upload/avatar', asset, 'file', 60000, onProgress);
        return uploadedUrl(raw, 'public_url', 'profile photo');
      } catch (error) {
        const failure = apiErrorFrom(error);
        throw new ApiError(
          `Could not upload the profile photo to SLbooking storage. ${failure.message}`,
          failure.status,
          failure.code || 'AVATAR_UPLOAD_FAILED',
        );
      }
    },
    async listingImage(asset: LocalAsset) {
      const raw = await uploadMultipart('/api/upload/listing-image', asset, 'file', 90000);
      return uploadedUrl(raw, 'public_url', 'listing photo');
    },
    async receipt(asset: LocalAsset, onProgress?: (progress: number) => void) {
      const raw = await uploadMultipart('/api/upload/receipt', asset, 'receipt', 90000, onProgress);
      return uploadedUrl(raw, 'url', 'receipt');
    },
    async message(asset: LocalAsset) {
      const raw = await uploadMultipart('/api/upload/message', asset, 'file', 90000);
      return uploadedUrl(raw, 'public_url', 'message image');
    },
    async storyMedia(asset: LocalAsset, onProgress?: (progress: number) => void) {
      const raw = await uploadMultipart('/api/upload/story-media', asset, 'file', 90000, onProgress);
      const url = uploadedUrl(raw, 'public_url', 'story media');
      return { url, type: raw?.type === 'video' ? 'video' : 'image' } as StoryMedia;
    },
    async adMedia(asset: LocalAsset, onProgress?: (progress: number) => void) {
      const raw = await uploadMultipart('/api/upload/ad-media', asset, 'file', 180000, onProgress);
      return uploadedUrl(raw, 'url', 'advertisement media');
    },
  },
};

export type { CheckoutDraft };
export { API_BASE_URL };
export default api;
