export type ListingCategory =
  | 'rental'
  | 'business'
  | 'land'
  | 'vehicle'
  | 'lifestyle'
  | 'tutoring';

export type ListingStatus = 'active' | 'expired' | 'draft' | 'suspended';

export type PriceUnit = 'per month' | 'per day' | 'fixed';

export interface ListingImage {
  id: string;
  listing_id: string;
  url: string;
  sort_order: number;
}

export interface ListingRental {
  property_type: string;
  bedrooms: number;
  bathrooms: number;
  area_sqft: number;
  furnished: boolean;
  parking: boolean;
}

export interface ListingLand {
  land_type: string;
  area_perches: number;
  road_access: boolean;
  deed_type: string;
}

export interface ListingVehicle {
  vehicle_type: string;
  make: string;
  model: string;
  year: number;
  mileage_km: number;
  fuel_type: string;
  transmission: string;
  condition: string;
}

export interface ListingBusiness {
  business_type: string;
  industry: string;
  employees: number;
  annual_revenue: number;
  established_year: number;
}

export interface ListingLifestyle {
  service_type: string;
  availability: Record<string, unknown>;
}

export interface ListingTutoring {
  subject: string;
  level: string;
  mode: 'online' | 'in-person' | 'both';
  languages: string[];
}

export interface Listing {
  id: string;
  user_id: string;
  category: ListingCategory;
  title: string;
  description: string;
  price: number;
  price_unit: PriceUnit;
  district: string;
  province: string;
  address: string;
  status: ListingStatus;
  is_featured: boolean;
  expires_at: string;
  view_count: number;
  created_at: string;
  updated_at: string;
  images: ListingImage[];
  rental?: ListingRental;
  land?: ListingLand;
  vehicle?: ListingVehicle;
  business?: ListingBusiness;
  lifestyle?: ListingLifestyle;
  tutoring?: ListingTutoring;
  avg_rating?: number;
  review_count?: number;
  liked?: boolean;
  owner?: {
    id: string;
    name: string;
    avatar_url: string;
    joined_date: string;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface User {
  id: string;
  email: string;
  isVerified: boolean;
  role: 'user' | 'admin';
  name: string;
  phone?: string;
  location?: string;
  bio?: string;
  avatar?: string;
  joinedDate: string;
}

export interface PublicUser {
  id: string;
  name: string;
  avatar: string;
  bio: string;
  joinedDate: string;
}

export interface Review {
  id: string;
  listing_id: string;
  reviewer_id: string;
  rating: number;
  comment: string;
  created_at: string;
  reviewer_name: string;
  reviewer_avatar: string;
}

export interface Conversation {
  id: string;
  listing_id?: string;
  listing_title?: string;
  other_user_id: string;
  other_user_name: string;
  other_user_avatar: string;
  last_message: string;
  unread_count: number;
  last_message_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  body?: string;
  attachment_url?: string;
  read_at?: string;
  created_at: string;
  sender_name: string;
  sender_avatar: string;
}

export interface AdPackage {
  id: string;
  name: string;
  category: string;
  duration_days: number;
  price_lkr: number;
  is_featured: boolean;
}

export interface Payment {
  id: string;
  amount_lkr: number;
  payment_method: string;
  payment_ref: string;
  status: 'pending' | 'pending_verification' | 'completed' | 'failed' | 'refunded';
  slip_url?: string;
  created_at: string;
  listing_title?: string;
  listing_category?: string;
  package_name?: string;
  duration_days?: number;
}

export interface Story {
  id: string;
  user_id: string;
  author_name: string;
  author_avatar: string;
  title: string;
  description: string;
  category: string;
  media_urls: Array<{ url: string; type: 'image' | 'video' }>;
  created_at: string;
  upvotes: number;
  downvotes: number;
  user_vote?: 'up' | 'down' | null;
}

export interface TutoringSubscription {
  id: string;
  user_id: string;
  listing_id: string;
  plan: '6-month' | '1-year';
  starts_at: string;
  expires_at: string;
  payment_id: string;
  created_at: string;
}

export interface FilterOptions {
  category?: ListingCategory;
  district?: string;
  q?: string;
  featured?: boolean;
  page?: number;
  limit?: number;
  property_type?: string;
  bedrooms?: number;
  furnished?: boolean;
  vehicle_type?: string;
  make?: string;
  fuel_type?: string;
  land_type?: string;
  service_type?: string;
  subject?: string;
  mode?: string;
  min_price?: number;
  max_price?: number;
}
