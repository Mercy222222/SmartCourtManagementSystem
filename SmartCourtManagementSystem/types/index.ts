export type CourtType = 'indoor' | 'outdoor' | 'panoramic';
export type SlotStatus = 'available' | 'hold' | 'booked' | 'maintenance';
export type MatchStatus = 'open' | 'full' | 'in_progress' | 'completed';
export type PaymentMethod = 'vnpay' | 'momo' | 'wallet' | 'bank_transfer' | 'cash';
export type Language = 'vi' | 'en';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  avatarSource?: any;
  vprRating: number; // e.g. 4.25 (scale 1.0 - 7.0)
  levelTitle: string; // 'Advanced Amateur', 'Intermediate', 'Pro'
  matchesPlayed: number;
  winRate: number; // percentage, e.g. 72
  walletBalance: number; // in VND
}

export interface Club {
  id: string;
  name: string;
  address: string;
  city: string;
  distanceKm: number;
  imageUrl: string;
  imageSource?: any;
  rating: number;
  totalCourts: number;
  amenities: string[];
  hotline?: string;
  operatingHours?: string;
}

export interface Court {
  id: string;
  clubId: string;
  name: string;
  type: CourtType;
  surface: string;
  pricePerHour: number;
  features: string[];
  dimensions?: string;
  lighting?: string;
  glassThickness?: string;
}

export interface TimeSlot {
  id: string;
  courtId: string;
  startTime: string; // '17:00'
  endTime: string;   // '18:30'
  date: string;      // '2026-10-18'
  price: number;     // e.g. 350000 VND
  status: SlotStatus;
  holdExpiresAt?: number; // timestamp
}

export interface Coach {
  id: string;
  name: string;
  title: string;
  titleEn: string;
  phone: string;
  email: string;
  avatarUrl: string;
  avatarSource?: any;
  rating: number;
  reviewCount: number;
  experienceYears: number;
  pricePerHour: number;
  bio: string;
  bioEn: string;
  specialties: string[];
  availableDays: string[];
  availableTimeSlots: string[];
}

export interface CoachingBooking {
  id: string;
  userId: string;
  coach: Coach;
  club: Club;
  date: string;
  timeSlot: string;
  totalPrice: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'pending' | 'paid' | 'cancelled' | 'refunded';
  notes?: string;
  createdAt: string;
}

export interface PlayerSlot {
  position: 1 | 2 | 3 | 4;
  userId?: string;
  user?: User;
  isPaid: boolean;
}

export interface OpenMatch {
  id: string;
  club: Club;
  court: Court;
  date: string;
  startTime: string;
  endTime: string;
  requiredRatingMin: number;
  requiredRatingMax: number;
  players: PlayerSlot[];
  pricePerPlayer: number;
  status: MatchStatus;
}

export interface Booking {
  id: string;
  userId: string;
  club: Club;
  court: Court;
  date: string;
  startTime: string;
  endTime: string;
  totalPrice: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'pending' | 'paid' | 'cancelled' | 'refunded';
  qrCodeToken: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  titleEn: string;
  message: string;
  messageEn: string;
  type: 'system' | 'booking' | 'match' | 'wallet' | 'maintenance';
  timestamp: string;
  isRead: boolean;
  actionUrl?: string;
}

export interface MaintenanceNotice {
  id: string;
  active: boolean;
  title: string;
  titleEn: string;
  message: string;
  messageEn: string;
  scheduledTime: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface WalletTransaction {
  id: string;
  type: 'topup' | 'payment' | 'refund';
  amount: number;
  description: string;
  timestamp: string;
  paymentMethod: string;
  status: 'success' | 'failed' | 'pending';
}
