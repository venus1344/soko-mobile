export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED';

export type OrderAuditAction = 'ORDER_CREATED' | 'STATUS_CHANGED' | 'DRIVER_ASSIGNED' | 'ORDER_UPDATED' | 'ORDER_DELETED';

export interface OrderAuditLog {
  id: number;
  action: OrderAuditAction;
  details: string | null;
  actorName: string;
  actorId: string;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string | null;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  customerId: string;
  status: OrderStatus;
  deliveryNotes: string | null;
  driverId: string | null;
  deliveryAddressId: string | null;
  totalAmount: number | null;
  recipe: boolean | null;
  smart: boolean | null;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
  auditLogs?: OrderAuditLog[];
}

export interface OrderItemInput {
  productId: string;
  quantity: number;
}

export interface OrderCreatePayload {
  items: OrderItemInput[];
  deliveryAddressId?: string;
  deliveryNotes?: string;
}
