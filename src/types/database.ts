export type Locale = 'id' | 'en';

export type UserRole = 'customer' | 'admin';
export type DifficultyLevel = 'easy' | 'moderate' | 'challenging';
export type DepartureStatus = 'open' | 'full' | 'closed';
export type BookingStatus = 'pending_payment' | 'confirmed' | 'cancelled' | 'completed';
export type PaymentStatus = 'pending' | 'under_review' | 'verified' | 'rejected';
export type CurrencyCode = 'IDR' | 'USD';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  whatsapp: string | null;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Destination {
  id: string;
  slug: string;
  name_id: string;
  name_en: string;
  region: string;
  tagline_id: string;
  tagline_en: string;
  description_id: string;
  description_en: string;
  activities_id: string[];
  activities_en: string[];
  travel_info_id: string;
  travel_info_en: string;
  cover_image_url: string;
  gallery_urls: string[];
  latitude: number | null;
  longitude: number | null;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface PackageImage {
  id: string;
  package_id: string;
  image_url: string;
  alt_id: string;
  alt_en: string;
  sort_order: number;
  created_at: string;
}

export interface ItineraryDay {
  id: string;
  package_id: string;
  day_number: number;
  title_id: string;
  title_en: string;
  description_id: string;
  description_en: string;
  meals: string | null;
  accommodation_id: string | null;
  accommodation_en: string | null;
  created_at: string;
}

export interface PackageDeparture {
  id: string;
  package_id: string;
  departure_date: string;
  total_capacity: number;
  reserved_seats: number;
  booked_seats: number;
  status: DepartureStatus;
  created_at: string;
  updated_at: string;
}

export interface TourPackage {
  id: string;
  slug: string;
  destination_id: string | null;
  title_id: string;
  title_en: string;
  subtitle_id: string;
  subtitle_en: string;
  overview_id: string;
  overview_en: string;
  duration_days: number;
  duration_nights: number;
  difficulty: DifficultyLevel;
  price_idr: number;
  price_usd: number;
  max_participants: number;
  meeting_point_id: string;
  meeting_point_en: string;
  included_id: string[];
  included_en: string[];
  excluded_id: string[];
  excluded_en: string[];
  preparation_id: string[];
  preparation_en: string[];
  guidelines_id: string[];
  guidelines_en: string[];
  cover_image_url: string;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  destination?: Destination | null;
  images?: PackageImage[];
  itineraries?: ItineraryDay[];
  departures?: PackageDeparture[];
}

export interface BookingParticipant {
  id: string;
  booking_id: string;
  full_name: string;
  nationality: string | null;
  dietary_notes: string | null;
  created_at: string;
}

export interface Payment {
  id: string;
  booking_id: string;
  amount: number;
  currency: CurrencyCode;
  bank_name: string | null;
  account_holder: string | null;
  transfer_date: string | null;
  proof_path: string | null;
  status: PaymentStatus;
  rejection_reason: string | null;
  verified_by: string | null;
  verified_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  booking_code: string;
  user_id: string | null;
  package_id: string;
  departure_id: string;
  customer_name: string;
  customer_email: string;
  customer_whatsapp: string;
  emergency_contact: string | null;
  participant_count: number;
  currency: CurrencyCode;
  unit_price: number;
  total_price: number;
  special_requests: string | null;
  booking_status: BookingStatus;
  payment_status: PaymentStatus;
  expires_at: string;
  confirmed_at: string | null;
  cancelled_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  package?: TourPackage | null;
  departure?: PackageDeparture | null;
  payments?: Payment[];
  participants?: BookingParticipant[];
}

export interface GalleryItem {
  id: string;
  title_id: string;
  title_en: string;
  caption_id: string;
  caption_en: string;
  alt_id: string;
  alt_en: string;
  category: string;
  image_url: string;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface JournalCategory {
  id: string;
  slug: string;
  name_id: string;
  name_en: string;
  created_at: string;
}

export interface JournalTranslation {
  id: string;
  post_id: string;
  locale: Locale;
  title: string;
  excerpt: string;
  content: string;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface JournalPost {
  id: string;
  slug: string;
  category_id: string | null;
  author_name: string;
  author_role: string;
  cover_image_url: string;
  reading_time_minutes: number;
  is_featured: boolean;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  category?: JournalCategory | null;
  translations?: JournalTranslation[];
}

export interface ConservationProgram {
  id: string;
  slug: string;
  title_id: string;
  title_en: string;
  summary_id: string;
  summary_en: string;
  content_id: string;
  content_en: string;
  category: string;
  cover_image_url: string;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ConservationContribution {
  id: string;
  program_id: string | null;
  booking_id: string | null;
  contributor_name: string;
  amount_idr: number;
  notes: string | null;
  recorded_at: string;
  created_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  whatsapp: string | null;
  subject: string;
  message: string;
  locale: Locale;
  status: 'new' | 'read' | 'replied';
  created_at: string;
}

export interface SiteSettings {
  id: string;
  brand_name: string;
  full_brand_name: string;
  tagline_id: string;
  tagline_en: string;
  contact_email: string;
  whatsapp_number: string;
  instagram_url: string | null;
  youtube_url: string | null;
  address_id: string;
  address_en: string;
  bank_name: string;
  bank_account_number: string;
  bank_account_holder: string;
  bank_branch: string | null;
  default_locale: Locale;
  seo_title_id: string;
  seo_title_en: string;
  seo_description_id: string;
  seo_description_en: string;
  updated_at: string;
}
