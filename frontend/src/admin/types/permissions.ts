export type AdminRole =
  | 'SUPER_ADMIN'
  | 'PRODUCT_MANAGER'
  | 'USER_MANAGER'
  | 'FINANCE'
  | 'SEO_EDITOR';

export type AdminPermission =
  | 'dashboard'
  | 'users'
  | 'products'
  | 'attributes'
  | 'categories'
  | 'collections'
  | 'brands'
  | 'discounts'
  | 'orders'
  | 'reviews'
  | 'gold'
  | 'seo'
  | 'roles';

export const ROLE_PERMISSIONS: Record<AdminRole, AdminPermission[]> = {
  SUPER_ADMIN: [
    'dashboard', 'users', 'products', 'attributes', 'categories',
    'collections', 'brands', 'discounts', 'orders', 'reviews', 'gold', 'seo', 'roles',
  ],
  PRODUCT_MANAGER: [
    'dashboard', 'products', 'attributes', 'categories', 'collections', 'brands',
  ],
  USER_MANAGER: ['dashboard', 'users', 'reviews', 'orders'],
  FINANCE: ['dashboard', 'orders', 'discounts', 'gold'],
  SEO_EDITOR: ['dashboard', 'products', 'categories', 'seo'],
};

export const ROLE_LABELS: Record<AdminRole, string> = {
  SUPER_ADMIN: 'مدیر کل',
  PRODUCT_MANAGER: 'مدیر محصول',
  USER_MANAGER: 'مدیر کاربران',
  FINANCE: 'مالی',
  SEO_EDITOR: 'سئو',
};

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  isActive: boolean;
}
