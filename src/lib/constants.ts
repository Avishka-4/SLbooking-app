export const SL_DISTRICTS = [
  'Ampara', 'Anuradhapura', 'Badulla', 'Batticaloa', 'Colombo',
  'Galle', 'Gampaha', 'Hambantota', 'Jaffna', 'Kalutara',
  'Kandy', 'Kegalle', 'Kilinochchi', 'Kurunegala', 'Mannar',
  'Matale', 'Matara', 'Monaragala', 'Mullaitivu', 'Nuwara Eliya',
  'Polonnaruwa', 'Puttalam', 'Ratnapura', 'Trincomalee', 'Vavuniya',
];

export const PROVINCES = [
  'Central', 'Eastern', 'North Central', 'Northern',
  'North Western', 'Sabaragamuwa', 'Southern', 'Uva', 'Western',
];

export const REPAIR_SERVICE_TYPES = [
  { value: 'plumbing', label: 'Plumbing' },
  { value: 'electrical', label: 'Electrical' },
  { value: 'ac_repair', label: 'AC Repair' },
  { value: 'phone_electronics', label: 'Phone & Electronics' },
  { value: 'vehicle_repair', label: 'Vehicle Repair' },
  { value: 'furniture', label: 'Furniture Repair' },
  { value: 'welding', label: 'Welding & Fabrication' },
  { value: 'painting', label: 'Painting & Plastering' },
  { value: 'roofing', label: 'Roofing & Waterproofing' },
  { value: 'appliance', label: 'Appliance Repair' },
  { value: 'other', label: 'Other' },
] as const;

export const REPAIR_PRICE_UNITS = [
  'per job', 'per hour', 'starting from', 'per visit', 'per day', 'negotiable',
];

export function getRepairServiceLabel(value?: string | null): string {
  return REPAIR_SERVICE_TYPES.find((service) => service.value === value)?.label || value || '';
}

export const LAND_TYPES = [
  'Agricultural', 'Commercial', 'Industrial',
  'Residential', 'Mixed Use', 'Bare Land',
];

export const DEED_TYPES = ['Freehold', 'Leasehold', 'Share Certificate', 'Other'];

export const BUSINESS_TYPES = [
  'Retail', 'Restaurant', 'Manufacturing', 'Service',
  'Franchise', 'Online Business', 'Other',
];

export const INDUSTRIES = [
  'Agriculture', 'Construction', 'Education', 'Finance',
  'Food & Beverage', 'Healthcare', 'Hospitality', 'IT & Technology',
  'Logistics', 'Manufacturing', 'Retail', 'Real Estate',
  'Tourism', 'Other',
];

export const LIFESTYLE_SERVICES = [
  'Photography', 'Videography', 'Event Planning', 'Catering',
  'Beauty & Grooming', 'Fitness Training', 'Cleaning', 'Landscaping',
  'Plumbing', 'Electrical', 'Painting', 'Home Repair',
  'Tailoring', 'Wedding Services', 'Other',
];

export const CATEGORY_LABELS: Record<string, string> = {
  repair: 'Repair Services',
  lifestyle: 'Lifestyle',
  business: 'Businesses',
  land: 'Lands',
};

export const CATEGORY_ICONS: Record<string, string> = {
  repair: 'construct',
  lifestyle: 'sparkles',
  business: 'briefcase',
  land: 'map',
};

export const STORY_CATEGORIES = [
  'Travel', 'Rentals', 'Lifestyle', 'Weddings', 'Guide', 'Food', 'Adventure',
];

export const PRICE_UNITS = ['per month', 'per day', 'per night', 'fixed'];

export const AD_PRICES = {
  image: { 7: 500, 14: 1000 },
  video: { 7: 1000, 14: 1500 },
} as const;
