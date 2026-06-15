import { apiClient } from './client';
import type { Booking, BookingStatus, PaymentMethod } from '../types';

export interface CreateBookingInput {
  craftsmanId: string;
  description: string;
  district: string;
  address?: string;
  nearestLandmark?: string;
  preferredTime?: string;
  paymentMethod?: PaymentMethod;
  isUrgent?: boolean;
}

export async function createBooking(input: CreateBookingInput): Promise<Booking> {
  const { data } = await apiClient.post('/bookings', input);
  return data;
}

export async function getMyBookings(): Promise<Booking[]> {
  const { data } = await apiClient.get('/bookings/mine');
  return data;
}

export async function getBooking(id: string): Promise<Booking> {
  const { data } = await apiClient.get(`/bookings/${id}`);
  return data;
}

export async function updateBookingStatus(
  id: string,
  status: BookingStatus,
  rejectionReason?: string,
): Promise<Booking> {
  const { data } = await apiClient.patch(`/bookings/${id}/status`, { status, rejectionReason });
  return data;
}

export async function completeBooking(id: string): Promise<Booking> {
  const { data } = await apiClient.patch(`/bookings/${id}/complete`, {});
  return data;
}

export async function getAllBookings(status?: BookingStatus): Promise<Booking[]> {
  const { data } = await apiClient.get('/bookings', { params: status ? { status } : {} });
  return data;
}
