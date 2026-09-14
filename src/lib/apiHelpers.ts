import axios from 'axios';
import { isSupportedCategory, resolveMediaUrl } from './config';
import { normalizeGoogleMapsUrl } from './listingLocation';
import type {
  Conversation, Listing, ListingBusiness, ListingCategoryData, ListingLand,
  ListingLifestyle, ListingRepair, Message, Review, Story, StoryMedia,
} from './types';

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
    const message = (typeof nested === 'string' ? nested : nested?.message)
      || body?.message
      || error.message
      || 'Something went wrong';
    return new ApiError(message, error.response?.status, typeof nested === 'object' ? nested?.code : body?.code);
  }
  return new ApiError(error instanceof Error ? error.message : 'Something went wrong');
}

export function unwrap<T = any>(payload: any): T {
  if (payload && typeof payload === 'object' && 'data' in payload && !Array.isArray(payload)) {
    return payload.data as T;
  }
  return payload as T;
}

function firstString(...values: unknown[]): string | undefined {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return undefined;
}

/** Normalize the public conversation contract and tolerate older nested profile shapes. */
export function normalizeConversation(raw: any): Conversation {
  const other = raw?.other_user ?? raw?.otherUser ?? raw?.other_profile
    ?? raw?.otherProfile ?? raw?.profile ?? null;
  const avatar = firstString(
    raw?.other_user_avatar,
    raw?.otherUserAvatar,
    raw?.other_user_avatar_url,
    other?.avatar,
    other?.avatar_url,
    other?.avatarUrl,
    raw?.participant_avatar,
  );

  return {
    ...raw,
    listing_id: raw?.listing_id ?? raw?.listingId ?? null,
    listing_title: raw?.listing_title ?? raw?.listingTitle ?? raw?.listing?.title ?? null,
    listing_category: isSupportedCategory(raw?.listing_category ?? raw?.listingCategory ?? raw?.listing?.category)
      ? (raw.listing_category ?? raw.listingCategory ?? raw.listing.category)
      : null,
    other_user_id: firstString(raw?.other_user_id, raw?.otherUserId, other?.id) ?? '',
    other_user_name: firstString(
      raw?.other_user_name,
      raw?.otherUserName,
      other?.name,
      other?.full_name,
      other?.fullName,
    ) ?? 'User',
    other_user_avatar: resolveMediaUrl(avatar) ?? null,
    last_message: raw?.last_message ?? raw?.lastMessage ?? null,
    unread_count: toNumber(raw?.unread_count ?? raw?.unreadCount),
    last_message_at: raw?.last_message_at ?? raw?.lastMessageAt ?? null,
  } as Conversation;
}

/** Resolve sender and attachment media returned as relative website paths. */
export function normalizeMessage(raw: any): Message {
  const sender = raw?.sender ?? raw?.sender_profile ?? raw?.senderProfile ?? raw?.profile ?? null;
  const avatar = firstString(
    raw?.sender_avatar,
    raw?.senderAvatar,
    raw?.sender_avatar_url,
    sender?.avatar,
    sender?.avatar_url,
    sender?.avatarUrl,
  );

  return {
    ...raw,
    conversation_id: raw?.conversation_id ?? raw?.conversationId ?? '',
    sender_id: firstString(raw?.sender_id, raw?.senderId, sender?.id) ?? '',
    body: raw?.body ?? null,
    attachment_url: resolveMediaUrl(
      firstString(raw?.attachment_url, raw?.attachmentUrl, raw?.attachment?.url),
    ) ?? null,
    read_at: raw?.read_at ?? raw?.readAt ?? null,
    created_at: raw?.created_at ?? raw?.createdAt,
    sender_name: firstString(
      raw?.sender_name,
      raw?.senderName,
      sender?.name,
      sender?.full_name,
      sender?.fullName,
    ),
    sender_avatar: resolveMediaUrl(avatar) ?? null,
  } as Message;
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

  // Split raw.images into separate images and videos arrays by file extension.
  const imageSource = Array.isArray(raw.images) ? raw.images : [];
  const images: string[] = [];
  const videos: string[] = [];
  for (const item of imageSource) {
    const rawUrl = typeof item === 'string' ? item : (item?.url ?? '');
    const url = resolveMediaUrl(rawUrl);
    if (!url) continue;
    if (/\.(mp4|mov|webm|avi)(\/?[?#]|$)/i.test(rawUrl)) {
      videos.push(url);
    } else {
      images.push(url);
    }
  }
  // Also pick up any videos the backend sends in a separate raw.videos field.
  const extraVideos = Array.isArray(raw.videos) ? raw.videos : [];
  for (const item of extraVideos) {
    const rawUrl = typeof item === 'string' ? item : (item?.url ?? '');
    const url = resolveMediaUrl(rawUrl);
    if (url && !videos.includes(url)) videos.push(url);
  }

  const categoryData = (raw.category_data || raw[raw.category] || null) as ListingCategoryData | null;
  const repairData = raw.category === 'repair' ? categoryData as ListingRepair | null : null;
  const owner = raw.owner || null;

  const listing: Listing = {
    ...raw,
    user_id: raw.user_id ?? owner?.id ?? null,
    description: raw.description ?? null,
    price: raw.price == null || raw.price === '' ? null : toNumber(raw.price),
    price_unit: raw.price_unit ?? null,
    province: raw.province || '',
    address: raw.address ?? null,
    google_maps_url: normalizeGoogleMapsUrl(raw.google_maps_url),
    is_featured: Boolean(raw.is_featured),
    expires_at: raw.expires_at ?? null,
    view_count: toNumber(raw.view_count),
    images,
    videos,
    avg_rating: toNumber(raw.avg_rating),
    review_count: toNumber(raw.review_count),
    reviews: Array.isArray(raw.reviews) ? raw.reviews.map(normalizeReview) : [],
    host_name: raw.host_name ?? owner?.name ?? null,
    host_phone: raw.host_phone ?? raw.contact_phone ?? repairData?.contact_phone ?? null,
    host_email: raw.host_email ?? null,
    host_avatar: resolveMediaUrl(raw.host_avatar ?? owner?.avatar_url) ?? null,
    created_by_admin: Boolean(raw.created_by_admin),
    contact_phone: raw.contact_phone ?? repairData?.contact_phone ?? raw.host_phone ?? null,
    contact_email: raw.contact_email ?? repairData?.contact_email ?? raw.host_email ?? null,
    category_data: categoryData,
  };

  if (raw.category === 'repair') listing.repair = categoryData as ListingRepair || undefined;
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
