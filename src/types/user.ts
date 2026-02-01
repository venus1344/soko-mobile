export type UserRole = 'ADMIN' | 'MANAGER' | 'DRIVER' | 'MARKET_OWNER' | 'CUSTOMER' | 'CUSTOMER_SUPPORT';

export type Action = 'view' | 'create' | 'update' | 'delete';
export type Resource = 'users' | 'products' | 'orders' | 'procurement_plans' | 'product_categories' | 'markets' | 'roles' | 'customer_addresses';

export type ResourcePermissions = {
  view: boolean;
  create: boolean;
  update: boolean;
  delete: boolean;
};

export type Permissions = Record<Resource, ResourcePermissions>;

export interface User {
  id: number;
  login: string;
  role: UserRole;
  email: string | null;
  phoneNumber: string | null;
  permissions: Permissions;
}
