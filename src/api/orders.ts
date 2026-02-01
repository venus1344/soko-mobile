import { apiRequest } from './client';
import type { Order, OrderCreatePayload, OrderStatus } from '../types/order';
import type { PaginatedResponse } from '../types/common';

export async function getOrders(page = 0, size = 10): Promise<PaginatedResponse<Order>> {
  return apiRequest<PaginatedResponse<Order>>(`/api/v1/orders?page=${page}&size=${size}`);
}

export async function getOrder(id: string): Promise<Order> {
  return apiRequest<Order>(`/api/v1/orders/${id}`);
}

export async function createOrder(data: OrderCreatePayload): Promise<Order> {
  return apiRequest<Order>('/api/v1/orders', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function patchOrder(id: string, data: Record<string, unknown>): Promise<Order> {
  return apiRequest<Order>(`/api/v1/orders/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function assignDriver(orderId: string, driverId: string): Promise<Order> {
  return apiRequest<Order>(`/api/v1/orders/${orderId}/assign-driver`, {
    method: 'PATCH',
    body: JSON.stringify({ driverId }),
  });
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
  return apiRequest<Order>(`/api/v1/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}
