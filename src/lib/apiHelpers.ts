import axios from 'axios';
import { isSupportedCategory, resolveMediaUrl } from './config';
import type { Listing, ListingBusiness, ListingCategoryData, ListingLand, ListingLifestyle, ListingRental, Review, Story, StoryMedia } from './types';

export class ApiError extends Error {
  status?: number;
  code?: string;

  constructor(message: string, status?: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export function toNumber(value: unknown, fallback = 0): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function apiErrorFrom(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (axios.isAxiosError(error)) {
    const body = error.response?.data as any;
    const nested = body?.error;
    const message = nested?.message || body?.message || error.message || 'Something went wrong';
    return new ApiError(message, error.response?.status, nested?.code || body?.code);
  }
  return new ApiError(error instanceof Error ? error.message : 'Something went wrong');
}

export function unwrap<T = any>(payload: any): T {
  if (payload && typeof payload === 'object' && 'data' in payload && !Array.isArray(payload)) {
    return payload.data as T;
  }
  return payload as T;
}

function normalizeReview(raw: any): Review {
  return {
    ...raw,
    rating: toNumber(raw?.rating),
    reviewer_avatar: resolveMediaUrl(raw?.reviewer_avatar),
  };
}

export function normalizeListing(raw: any): Listing {
  if (!isSupportedCategory(raw?.category)) throw new ApiError('This listing category is not supported in the mobile app.');
  const imageSource = Array.isArray(raw.images) ? raw.images : [];
  const images = imageSource
    .map((image: any) => resolveMediaUrl(typeof image === 'string' ? image : image?.url))
    .filter(Boolean) as string[];
  const categoryData = (raw.category_data || raw[raw.category] || null) as ListingCategoryData | null;
  const owner = raw.owner || null;

  const listing: Listing = {
    ...raw,
    user_id: raw.user_id ?? owner?.id ?? null,
    description: raw.description ?? null,
    price: raw.price == null || raw.price === '' ? null : toNumber(raw.price),
    price_unit: raw.price_unit ?? null,
    province: raw.province || '',
    address: raw.address ?? null,
    is_featured: Boolean(raw.is_featured),
    expires_at: raw.expires_at ?? null,
    view_count: toNumber(raw.view_count),
    images,
    avg_rating: toNumber(raw.avg_rating),
    review_count: toNumber(raw.review_count),
    reviews: Array.isArray(raw.reviews) ? raw.reviews.map(normalizeReview) : [],
    host_name: raw.host_name ?? owner?.name ?? null,
    host_phone: raw.host_phone ?? raw.contact_phone ?? null,
    host_email: raw.host_email ?? null,
    host_avatar: resolveMediaUrl(raw.host_avatar ?? owner?.avatar_url) ?? null,
    created_by_admin: Boolean(raw.created_by_admin),
    contact_phone: raw.contact_phone ?? raw.host_phone ?? null,
    category_data: categoryData,
  };

  if (raw.category === 'rental') listing.rental = categoryData as ListingRental || undefined;
  if (raw.category === 'lifestyle') listing.lifestyle = categoryData as ListingLifestyle || undefined;
  if (raw.category === 'business') listing.business = categoryData as ListingBusiness || undefined;
  if (raw.category === 'land') listing.land = categoryData as ListingLand || undefined;
  return listing;
}

export function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeStoryMedia(raw: any): StoryMedia | null {
  if (typeof raw === 'string') {
    const url = resolveMediaUrl(raw);
    return url ? { url, type: /\.(mp4|mov|webm)(\?|$)/i.test(raw) ? 'video' : 'image' } : null;
  }
  const url = resolveMediaUrl(raw?.url || raw?.public_url);
  if (!url) return null;
  return { url, type: raw?.type === 'video' ? 'video' : 'image' };
}

export function normalizeStory(raw: any): Story {
  return {
    ...raw,
    author_avatar: resolveMediaUrl(raw.author_avatar) ?? null,
    description: stripHtml(String(raw.description || '')),
    media_urls: (Array.isArray(raw.media_urls) ? raw.media_urls : [])
      .map(normalizeStoryMedia)
      .filter(Boolean) as StoryMedia[],
    upvotes: toNumber(raw.upvotes),
    downvotes: toNumber(raw.downvotes),
  };
}
