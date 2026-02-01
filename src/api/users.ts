import { apiRequest } from './client';

export async function requestPasswordResetCode(userId: number): Promise<void> {
  await apiRequest<void>(`/api/v1/users/${userId}/password/request-code`, {
    method: 'POST',
  });
}

export async function confirmPasswordReset(
  userId: number,
  code: string,
  password: string
): Promise<void> {
  await apiRequest<void>(`/api/v1/users/${userId}/password/confirm`, {
    method: 'POST',
    body: JSON.stringify({ code, password }),
  });
}
