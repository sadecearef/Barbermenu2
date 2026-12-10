export type TabKey = 'home' | 'services' | 'barbers' | 'gallery' | 'booking' | 'profile' | 'admin';
export type SecondaryPage = 'about' | 'contact' | null;
export type ServiceCategoryKey = 'haircut' | 'beard' | 'styling' | 'premium';
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';
export type FixedBarberId = 'barber_aref' | 'barber_omer' | 'barber_ali';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Barber {
  id: string;
  name: string;
  specialty: string;
  experience: string;
  bio: string;
  photoUrl: string;
  whatsappPhone?: string;
  email?: string;
  active: boolean;
  sortOrder: number;
  serviceIds?: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  durationMin: number;
  priceAzn: number;
  categoryKey: ServiceCategoryKey;
  imageUrl: string;
  active: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Booking {
  id: string;
  slotId: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  barberId: string;
  barberName: string;
  serviceId: string;
  serviceName: string;
  priceAzn: number;
  durationMin: number;
  date: string;
  time: string;
  status: BookingStatus;
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BookingSlot {
  slotId: string;
  barberId: string;
  date: string;
  time: string;
  bookingId: string;
  status: 'reserved';
  createdAt?: unknown;
}

export interface GalleryItem {
  id: string;
  barberId: FixedBarberId;
  barberName: string;
  title: string;
  imageUrl: string;
  active?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const FIELD_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_\-]+$/,
  DATE_PATTERN: /^20[0-9]{2}-[0-9]{2}-[0-9]{2}$/,
  TIME_PATTERN: /^(1[0-8]):(00|30)$/,
  DISPLAY_NAME_MAX: 80,
  EMAIL_MAX: 160,
  PHONE_MAX: 30,
  BIO_MAX: 300,
  NOTES_MAX: 240,
  NAME_MAX: 80,
  SPECIALTY_MAX: 100,
  EXPERIENCE_MAX: 40,
  DESCRIPTION_MAX: 300,
  URL_MAX: 500,
  GALLERY_TITLE_MAX: 120,
  GALLERY_URL_MAX: 1000,
  SERVICE_IDS_MAX: 30,
} as const;
