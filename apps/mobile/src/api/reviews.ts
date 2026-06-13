import { apiClient } from './client';
import type { Review } from '../types';

export interface CreateReviewInput {
  bookingId: string;
  rating: number;
  comment?: string;
}

export async function createReview(input: CreateReviewInput): Promise<Review> {
  const { data } = await apiClient.post('/reviews', input);
  return data;
}

export async function getCraftsmanReviews(craftsmanId: string): Promise<Review[]> {
  const { data } = await apiClient.get(`/reviews/craftsman/${craftsmanId}`);
  return data;
}
