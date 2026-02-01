export interface CustomerAddress {
  id: string;
  customerId: string;
  label: string;
  address: string;
  city: string;
  latitude: number | null;
  longitude: number | null;
  isDefault: boolean;
}

export interface AddressCreatePayload {
  label: string;
  address: string;
  city: string;
  latitude?: number;
  longitude?: number;
  isDefault?: boolean;
}

export interface AddressPatchPayload {
  label?: string;
  address?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  isDefault?: boolean;
}
