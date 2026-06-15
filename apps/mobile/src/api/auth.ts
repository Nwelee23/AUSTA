import { apiClient } from './client';
import type { User, UserRole } from '../types';

export interface SendOtpInput {
  phone: string;
}

export interface VerifyOtpInput {
  phone: string;
  code: string;
  name?: string;
  role?: UserRole;
}

export interface VerifyOtpResponse {
  accessToken: string;
  user: User;
  isNewUser: boolean;
}

export interface LoginInput {
  email: string;
  name?: string;
  role?: UserRole;
}

export async function login(input: LoginInput): Promise<VerifyOtpResponse> {
  const { data } = await apiClient.post('/auth/login', input);
  return data;
}

export async function sendOtp(input: SendOtpInput): Promise<{ message: string }> {
  const { data } = await apiClient.post('/auth/send-otp', input);
  return data;
}

export async function verifyOtp(input: VerifyOtpInput): Promise<VerifyOtpResponse> {
  const { data } = await apiClient.post('/auth/verify-otp', input);
  return data;
}

export async function getMe(): Promise<User> {
  const { data } = await apiClient.get('/auth/me');
  return data;
}

export async function updatePushToken(token: string): Promise<{ message: string }> {
  const { data } = await apiClient.patch('/auth/push-token', { token });
  return data;
}
