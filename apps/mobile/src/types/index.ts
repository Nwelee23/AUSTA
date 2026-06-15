export enum UserRole {
  CLIENT = 'client',
  CRAFTSMAN = 'craftsman',
  ADMIN = 'admin',
}

export enum BookingStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum PaymentMethod {
  CASH = 'cash',
  ONLINE = 'online',
}

export interface User {
  id: string;
  email?: string | null;
  phone?: string | null;
  name: string;
  role: UserRole;
  avatarUrl?: string | null;
  isActive: boolean;
  isVerified: boolean;
  craftsman?: Craftsman | null;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  nameAr: string;
  icon?: string | null;
  isActive: boolean;
  sortOrder: number;
  synonyms?: string[] | null;
  priceGuide?: string | null;
}

export interface Craftsman {
  id: string;
  userId: string;
  user?: User;
  category: Category;
  categoryId: string;
  bio?: string | null;
  district: string;
  priceRange?: string | null;
  customSpecialty?: string | null;
  idCardUrl?: string | null;
  idCardNameMatch?: boolean | null;
  portfolioUrls?: string[] | null;
  isApproved: boolean;
  whatsapp?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  ratingAvg: number;
  ratingCount: number;
  isAvailable: boolean;
  createdAt: string;
}

export interface Booking {
  id: string;
  client: User;
  clientId: string;
  craftsman: Craftsman;
  craftsmanId: string;
  description: string;
  district: string;
  address?: string | null;
  nearestLandmark?: string | null;
  preferredTime?: string | null;
  isUrgent: boolean;
  status: BookingStatus;
  paymentMethod: PaymentMethod;
  rejectionReason?: string | null;
  review?: Review | null;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  bookingId: string;
  clientId: string;
  craftsmanId: string;
  client?: { id: string; name: string };
  rating: number;
  comment?: string | null;
  createdAt: string;
}
