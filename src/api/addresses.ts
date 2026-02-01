import { apiRequest } from './client';
import type { CustomerAddress, AddressCreatePayload, AddressPatchPayload } from '../types/address';
import type { PaginatedResponse } from '../types/common';

export async function getAddresses(page = 0, size = 10): Promise<PaginatedResponse<CustomerAddress>> {
  return apiRequest<PaginatedResponse<CustomerAddress>>(`/api/v1/customer_addresses?page=${page}&size=${size}`);
}

export async function getAllAddresses(): Promise<CustomerAddress[]> {
  const response = await apiRequest<PaginatedResponse<CustomerAddress>>('/api/v1/customer_addresses?size=100');
  return response.content;
}

export async function createAddress(data: AddressCreatePayload): Promise<CustomerAddress> {
  return apiRequest<CustomerAddress>('/api/v1/customer_addresses', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function patchAddress(id: string, data: AddressPatchPayload): Promise<CustomerAddress> {
  return apiRequest<CustomerAddress>(`/api/v1/customer_addresses/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteAddress(id: string): Promise<void> {
  await apiRequest<void>(`/api/v1/customer_addresses/${id}`, {
    method: 'DELETE',
  });
}
