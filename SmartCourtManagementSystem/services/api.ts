import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import {
  MOCK_CLUBS,
  MOCK_COURTS,
  MOCK_COACHES,
  MOCK_OPEN_MATCHES,
  MOCK_BOOKINGS,
  CURRENT_USER,
} from '../constants/mockData';
import { Club, Court, TimeSlot, OpenMatch, Booking, Coach } from '../types';

const BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080/index.php?url=smartcourt';
const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK === 'true';
const TOKEN_STORAGE_KEY = 'smartcourt_jwt_token';

export const tokenStorage = {
  get: async (): Promise<string | null> => {
    try {
      return await SecureStore.getItemAsync(TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  },
  set: async (token: string): Promise<void> => {
    try {
      await SecureStore.setItemAsync(TOKEN_STORAGE_KEY, token);
    } catch {
      // Ignore secure store errors on unsupported web environments
    }
  },
  clear: async (): Promise<void> => {
    try {
      await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY);
    } catch {
      // Ignore
    }
  },
};

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(async (config) => {
  const token = await tokenStorage.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error?.response?.status === 401) {
      await tokenStorage.clear();
    }
    return Promise.reject(error);
  }
);

export const apiService = {
  getClubs: async (): Promise<Club[]> => {
    if (USE_MOCK) return MOCK_CLUBS;
    try {
      const response = await apiClient.get('/clubs');
      if (response.data?.success && Array.isArray(response.data.data)) {
        return response.data.data;
      }
      return MOCK_CLUBS;
    } catch {
      return MOCK_CLUBS;
    }
  },

  getCourts: async (clubId: string): Promise<Court[]> => {
    if (USE_MOCK) return MOCK_COURTS.filter((c) => c.clubId === clubId);
    try {
      const response = await apiClient.get(`/courts/${clubId}`);
      if (response.data?.success && Array.isArray(response.data.data)) {
        return response.data.data;
      }
      return MOCK_COURTS.filter((c) => c.clubId === clubId);
    } catch {
      return MOCK_COURTS.filter((c) => c.clubId === clubId);
    }
  },

  getCoaches: async (): Promise<Coach[]> => {
    return MOCK_COACHES;
  },

  getTimeSlots: async (courtId: string, date: string): Promise<TimeSlot[]> => {
    if (USE_MOCK) return [];
    try {
      const response = await apiClient.get('/slots', {
        params: { court_id: courtId, date },
      });
      if (response.data?.success && Array.isArray(response.data.data)) {
        return response.data.data;
      }
      return [];
    } catch {
      return [];
    }
  },

  holdSlot: async (payload: {
    courtId: string;
    date: string;
    startTime: string;
    endTime: string;
  }): Promise<{ ok: boolean; lockToken?: string; expiresAt?: number; message?: string }> => {
    if (USE_MOCK) {
      return {
        ok: true,
        lockToken: `mock_lock_${Date.now()}`,
        expiresAt: Math.floor(Date.now() / 1000) + 300,
      };
    }
    const response = await apiClient.post('/hold', {
      court_id: payload.courtId,
      date: payload.date,
      start_time: payload.startTime,
      end_time: payload.endTime,
    });
    return {
      ok: Boolean(response.data?.success),
      lockToken: response.data?.lock_token,
      expiresAt: response.data?.expires_at,
      message: response.data?.message,
    };
  },

  releaseHold: async (payload: {
    courtId: string;
    date: string;
    startTime: string;
    lockToken: string;
  }): Promise<boolean> => {
    if (USE_MOCK) return true;
    const response = await apiClient.delete('/hold', {
      data: {
        court_id: payload.courtId,
        date: payload.date,
        start_time: payload.startTime,
        lock_token: payload.lockToken,
      },
    });
    return Boolean(response.data?.success);
  },

  getOpenMatches: async (): Promise<OpenMatch[]> => {
    return MOCK_OPEN_MATCHES;
  },

  getBookings: async (): Promise<Booking[]> => {
    if (USE_MOCK) return MOCK_BOOKINGS;
    try {
      const response = await apiClient.get('/bookings');
      if (response.data?.success && Array.isArray(response.data.data)) {
        return response.data.data;
      }
      return MOCK_BOOKINGS;
    } catch {
      return MOCK_BOOKINGS;
    }
  },

  createBooking: async (bookingData: Partial<Booking> & { lockToken?: string }): Promise<Booking> => {
    if (!USE_MOCK) {
      try {
        const response = await apiClient.post('/bookings', {
          club_id: bookingData.club?.id,
          court_id: bookingData.court?.id,
          date: bookingData.date,
          start_time: bookingData.startTime,
          end_time: bookingData.endTime,
          payment_method: bookingData.paymentMethod || 'wallet',
          lock_token: bookingData.lockToken,
        });
        if (response.data?.success && response.data.data) {
          return response.data.data;
        }
      } catch {
        // Fall through to local offline booking object if backend is unreachable
      }
    }

    return {
      id: `BK-${Date.now()}`,
      userId: CURRENT_USER.id,
      club: bookingData.club || MOCK_CLUBS[0],
      court: bookingData.court || MOCK_COURTS[0],
      date: bookingData.date || new Date().toISOString().slice(0, 10),
      startTime: bookingData.startTime || '18:30',
      endTime: bookingData.endTime || '20:00',
      totalPrice: bookingData.totalPrice || 420000,
      paymentMethod: bookingData.paymentMethod || 'wallet',
      paymentStatus: 'paid',
      qrCodeToken: `SC-${Date.now()}-QR`,
      createdAt: new Date().toISOString(),
    };
  },

  cancelBooking: async (bookingId: string): Promise<{ ok: boolean; refundAmount?: number; message?: string }> => {
    if (USE_MOCK) return { ok: true, refundAmount: 0 };
    const response = await apiClient.post('/cancel', { booking_id: bookingId });
    return {
      ok: Boolean(response.data?.success),
      refundAmount: response.data?.refund_amount,
      message: response.data?.message,
    };
  },
};
