import { apiRequest } from './client';

export async function registerPushToken(token: string, platform: string = 'expo'): Promise<void> {
  await apiRequest<void>('/api/v1/device-tokens', {
    method: 'POST',
    body: JSON.stringify({ token, platform }),
  });
}

export async function unregisterPushToken(token: string): Promise<void> {
  await apiRequest<void>('/api/v1/device-tokens', {
    method: 'DELETE',
    body: JSON.stringify({ token }),
  });
}
