import type { SupportedCategory } from './config';

export type ListingCategory = SupportedCategory;
export type ListingStatus = 'active' | 'draft' | 'pending_payment' | 'expired' | 'suspended';

export interface LocalAsset {
  uri: string;
  name: string;
  type: string;
  size?: number;
  /** The browser File returned by expo-image-picker. Native uploads use `uri`. */
  file?: Blob;
}

export interface ListingRental {
  property_type?: string; bedrooms?: number; bathrooms?: number; area_sqft?: number;
  furnished?: boolean; parking?: boolean;
}
export interface ListingLifestyle { service_type?: string; availability?: string | Record<string, unknown> }
export interface ListingBusiness {
  business_type?: string; industry?: string; employees?: number;
  annual_revenue?: number; established_year?: number;
}
export interface ListingLand { land_type?: string; area_perches?: number; road_access?: boolean; deed_type?: string }
export type ListingCategoryData = ListingRental | ListingLifestyle | ListingBusiness | ListingLand;

export interface Review {
  id: string; listing_id: string; reviewer_id: string; rating: number;
  comment?: string | null; created_at: string; reviewer_name: string; reviewer_avatar?: string | null;
}

export interface Listing {
  id: string;
  user_id: string | null;
  category: ListingCategory;
  title: string;
  description: string | null;
  price: number | null;
  price_unit: string | null;
  district: string;
  province: string;
  address: string | null;
  status: ListingStatus;
  is_featured: boolean;
  expires_at: string | null;
  view_count: number;
  created_at: string;
  updated_at: string;
  images: string[];
  avg_rating: number;
  review_count: number;
  reviews?: Review[];
  liked?: boolean;
  host_name: string | null;
  host_phone: string | null;
  host_email?: string | null;
  host_avatar: string | null;
  created_by_admin: boolean;
  contact_phone: string | null;
  category_data: ListingCategoryData | null;
  rental?: ListingRental;
  lifestyle?: ListingLifestyle;
  business?: ListingBusiness;
  land?: ListingLand;
}

export interface ListingPayload {
  category: ListingCategory; title: string; description: string; price: number; price_unit: string;
  district: string; province: string; address: string; images: string[];
  property_type?: string; bedrooms?: number; bathrooms?: number; area_sqft?: number;
  furnished?: boolean; parking?: boolean; service_type?: string; availability?: string;
  business_type?: string; industry?: string; employees?: number; annual_revenue?: number;
  established_year?: number; land_type?: string; area_perches?: number; road_access?: boolean; deed_type?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; pages: number };
}

export interface CurrentUser {
  id: string; email: string; isVerified: boolean; role: 'user'; name: string;
  phone?: string; location?: string; bio?: string; avatar?: string; joinedDate?: string;
}
export type User = CurrentUser;
export interface PublicUser {
  id?: string; name: string; avatar?: string | null; bio?: string | null; joinedDate?: string | null;
}

export interface Conversation {
  id: string; listing_id: string | null; listing_title: string | null;
  listing_category: ListingCategory | null; other_user_id: string; other_user_name: string;
  other_user_avatar: string | null; last_message: string | null; unread_count: number; last_message_at: string | null;
}
export interface Message {
  id: string; conversation_id: string; sender_id: string; body: string | null;
  attachment_url: string | null; read_at?: string | null; created_at: string;
  sender_name?: string; sender_avatar?: string | null;
}

export interface ListingPackage {
  id: string; name: string; category: ListingCategory | 'ad' | string;
  duration_days: number; price_lkr: number; is_featured?: boolean; is_active?: boolean;
}
export type AdPackage = ListingPackage;

export interface Payment {
  id: string; amount_lkr: number; payment_method: string; payment_ref: string;
  status: 'pending' | 'pending_verification' | 'completed' | 'failed' | 'refunded';
  slip_url?: string | null; duration_days?: number | null; created_at: string;
  listing_title?: string | null; listing_category?: ListingCategory | null; package_name?: string | null;
}

export interface StoryMedia { url: string; type: 'image' | 'video' }
export interface Story {
  id: string; user_id: string; author_name: string; author_avatar: string | null;
  title: string; description: string; category: string; media_urls: StoryMedia[];
  created_at: string; upvotes: number; downvotes: number; user_vote?: 'up' | 'down' | null;
}

export interface SponsoredAd {
  id: string; user_id?: string | null; headline: string; description?: string | null;
  image_url: string; cta_text?: string | null; advertiser_name: string; category?: string | null;
  link?: string | null; status?: 'pending' | 'active' | 'rejected'; slip_url?: string | null;
  payment_ref?: string | null; amount_lkr?: number | null; duration_days?: number | null;
  expires_at?: string | null; created_at?: string;
}

export interface SearchResult {
  id: string; category: ListingCategory; title: string; description: string; price: number;
  price_unit: string; district: string; status: string; rank: number; image: string | null;
}

export interface FilterOptions {
  category?: ListingCategory; district?: string; status?: ListingStatus | 'all'; q?: string;
  user_id?: string; featured?: boolean; page?: number; limit?: number; property_type?: string;
  bedrooms?: number; furnished?: boolean; land_type?: string; service_type?: string;
  business_type?: string; min_price?: number; max_price?: number; min_rating?: number;
}

export interface CheckoutDraft {
  kind: 'listing'; listingId: string; category: ListingCategory; listingTitle: string; createdAt: string;
}
