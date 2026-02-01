import { apiRequest } from './client';
import type { Product } from '../types/product';
import type { ProductMarket } from '../types/market';
import type { PaginatedResponse } from '../types/common';

export async function getProducts(page = 0, size = 20): Promise<PaginatedResponse<Product>> {
  return apiRequest<PaginatedResponse<Product>>(`/api/v1/products?page=${page}&size=${size}`);
}

export async function getProduct(id: string): Promise<Product> {
  return apiRequest<Product>(`/api/v1/products/${id}`);
}

export async function getAvailableProducts(page = 0, size = 20): Promise<PaginatedResponse<ProductMarket>> {
  return apiRequest<PaginatedResponse<ProductMarket>>(`/api/v1/products/available?page=${page}&size=${size}`);
}
