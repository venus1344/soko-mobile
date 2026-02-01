export interface Market {
  id: string;
  name: string;
  address: string;
  city: string;
  description: string | null;
  latitude: number | null;
  longitude: number | null;
  operatingHours: string | null;
  contactPhone: string | null;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
  deletedAt: string | null;
}

export interface ProductMarket {
  id: string;
  productId: string;
  productName: string;
  marketId: string;
  marketName: string;
  priceOverride: number | null;
  stockQuantity: number;
  isAvailable: boolean;
  effectivePrice: number;
}

export interface ProductMarketCreatePayload {
  productId: string;
  priceOverride?: number;
  stockQuantity?: number;
  isAvailable?: boolean;
}

export interface ProductMarketPatchPayload {
  priceOverride?: number;
  stockQuantity?: number;
  isAvailable?: boolean;
}
