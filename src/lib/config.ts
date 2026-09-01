// Use the deployed canonical host directly. The bare domain currently issues a
// 308 redirect to www; native clients may not replay multipart upload bodies
// across that redirect and report only a generic "Network Error".
const configuredApiBaseUrl = (process.env.EXPO_PUBLIC_API_URL || 'https://www.slbooking.lk').replace(/\/$/, '');
export const API_BASE_URL = configuredApiBaseUrl === 'https://slbooking.lk'
  ? 'https://www.slbooking.lk'
  : configuredApiBaseUrl;

export const SUPPORTED_CATEGORIES = ['repair', 'lifestyle', 'business', 'land'] as const;
export type SupportedCategory = (typeof SUPPORTED_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<SupportedCategory, string> = {
  repair: 'Repair Services',
  lifestyle: 'Lifestyle',
  business: 'Businesses',
  land: 'Lands',
};

export const SUPPORT = {
  whatsappDisplay: '077 8273163',
  whatsappUrl: 'https://wa.me/94778273163',
  email: 'slbooking.lk@gmail.com',
  address: 'No. 230/B, Bishop Watha Madha Para,\nBandirippuwa, Lunuwila',
  hours: 'Monday–Friday, 9 AM–6 PM',
} as const;

export const BANK_DETAILS = {
  account: '1030 5531 1300',
  bank: 'Sampath Bank PLC - 7278',
  branch: 'Wennappuwa - 030',
} as const;

export function isSupportedCategory(value: unknown): value is SupportedCategory {
  return typeof value === 'string' && SUPPORTED_CATEGORIES.includes(value as SupportedCategory);
}

export function resolveMediaUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${API_BASE_URL}${url.startsWith('/') ? url : `/${url}`}`;
}

export function googleMapsSearchUrl(address?: string | null, district?: string | null): string {
  const location = [address, district, 'Sri Lanka'].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
}

export function assertPublicApiPath(path: string): void {
  const pathname = path.startsWith('http') ? new URL(path).pathname : path.split('?')[0];
  if (pathname === '/api/admin' || pathname.startsWith('/api/admin/')) {
    throw new Error('Admin endpoints are not available in the SLbooking mobile app.');
  }
}
