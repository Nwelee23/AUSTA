import { apiClient } from './client';
import type { Craftsman } from '../types';

export interface FilterCraftsmenInput {
  categoryId?: string;
  district?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface CraftsmenPage {
  data: Craftsman[];
  total: number;
}

export async function getCraftsmen(filter: FilterCraftsmenInput = {}): Promise<CraftsmenPage> {
  const { data } = await apiClient.get('/craftsmen', { params: filter });
  return data;
}

export async function getCraftsman(id: string): Promise<Craftsman> {
  const { data } = await apiClient.get(`/craftsmen/${id}`);
  return data;
}

export async function getMyCraftsmanProfile(): Promise<Craftsman> {
  const { data } = await apiClient.get('/craftsmen/my-profile');
  return data;
}

export interface CreateCraftsmanInput {
  categoryId: string;
  district: string;
  bio?: string;
  priceRange?: string;
  whatsapp?: string;
  customSpecialty?: string;
}

export async function createCraftsmanProfile(input: CreateCraftsmanInput): Promise<Craftsman> {
  const { data } = await apiClient.post('/craftsmen', input);
  return data;
}

export type UpdateCraftsmanInput = Partial<CreateCraftsmanInput> & { isAvailable?: boolean };

export async function updateCraftsmanProfile(input: UpdateCraftsmanInput): Promise<Craftsman> {
  const { data } = await apiClient.patch('/craftsmen/my-profile', input);
  return data;
}

export async function uploadPortfolioImages(uris: string[]): Promise<{ message: string; urls: string[] }> {
  const form = new FormData();
  uris.forEach((uri, index) => {
    const filename = uri.split('/').pop() ?? `portfolio-${index}.jpg`;
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';
    form.append('images', { uri, name: filename, type } as unknown as Blob);
  });

  const { data } = await apiClient.post('/craftsmen/my-profile/portfolio', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function approveCraftsman(id: string): Promise<Craftsman> {
  const { data } = await apiClient.patch(`/craftsmen/${id}/approve`);
  return data;
}

export async function suspendCraftsman(id: string): Promise<Craftsman> {
  const { data } = await apiClient.patch(`/craftsmen/${id}/suspend`);
  return data;
}

export async function uploadIdCard(uri: string): Promise<{ message: string; url: string; nameMatch: boolean | null }> {
  const filename = uri.split('/').pop() ?? 'id-card.jpg';
  const match = /\.(\w+)$/.exec(filename);
  const type = match ? `image/${match[1]}` : 'image/jpeg';

  const form = new FormData();
  form.append('image', { uri, name: filename, type } as unknown as Blob);

  const { data } = await apiClient.post('/craftsmen/my-profile/id-card', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}
