import { apiRequest } from './client';
import type { Market, ProductMarket, ProductMarketCreatePayload, ProductMarketPatchPayload } from '../types/market';
import type { PaginatedResponse } from '../types/common';

export async function getPublicMarkets(page = 0, size = 10): Promise<PaginatedResponse<Market>> {
  return apiRequest<PaginatedResponse<Market>>(`/api/v1/markets/public?page=${page}&size=${size}`);
}

export async function getMarkets(page = 0, size = 10): Promise<PaginatedResponse<Market>> {
  return apiRequest<PaginatedResponse<Market>>(`/api/v1/markets?page=${page}&size=${size}`);
}

export async function getMarket(id: string): Promise<Market> {
  return apiRequest<Market>(`/api/v1/markets/${id}`);
}

export async function getAvailableMarketProducts(marketId: string, page = 0, size = 20): Promise<PaginatedResponse<ProductMarket>> {
  return apiRequest<PaginatedResponse<ProductMarket>>(`/api/v1/markets/${marketId}/products/available?page=${page}&size=${size}`);
}

export async function getMarketProducts(marketId: string, page = 0, size = 20): Promise<PaginatedResponse<ProductMarket>> {
  return apiRequest<PaginatedResponse<ProductMarket>>(`/api/v1/markets/${marketId}/products?page=${page}&size=${size}`);
}

export async function addProductToMarket(marketId: string, data: ProductMarketCreatePayload): Promise<ProductMarket> {
  return apiRequest<ProductMarket>(`/api/v1/markets/${marketId}/products`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateProductInMarket(marketId: string, productId: string, data: ProductMarketPatchPayload): Promise<ProductMarket> {
  return apiRequest<ProductMarket>(`/api/v1/markets/${marketId}/products/${productId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function removeProductFromMarket(marketId: string, productId: string): Promise<void> {
  await apiRequest<void>(`/api/v1/markets/${marketId}/products/${productId}`, {
    method: 'DELETE',
  });
}
