import { apiClient } from './client';
import type { Craftsman } from '../types';

export interface AdminStats {
  totalUsers: number;
  totalCraftsmen: number;
  pendingCraftsmen: number;
  totalBookings: number;
}

export async function getAdminStats(): Promise<AdminStats> {
  const { data } = await apiClient.get('/admin/stats');
  return data;
}

export async function getPendingCraftsmen(): Promise<Craftsman[]> {
  const { data } = await apiClient.get('/admin/pending-craftsmen');
  return data;
}

export async function getAllCraftsmen(): Promise<Craftsman[]> {
  const { data } = await apiClient.get('/admin/craftsmen');
  return data;
}
