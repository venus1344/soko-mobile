import { apiRequest } from './client';
import type { User } from '../types/user';

interface SignInRequest {
  login: string;
  password: string;
}

interface SignInResponse {
  accessToken: string;
}

export async function signIn(credentials: SignInRequest): Promise<SignInResponse> {
  return apiRequest<SignInResponse>('/api/v1/auth/signin', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export async function getCurrentUser(): Promise<User> {
  return apiRequest<User>('/api/v1/auth/me');
}
