import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  ROLE_PERMISSIONS,
  type AdminPermission,
  type AdminRole,
  type AdminUser,
} from '../types/permissions';

const STORAGE_KEY = 'miladzar_admin';

const DEFAULT_ADMINS: AdminUser[] = [
  {
    id: 'admin_1',
    email: 'admin@miladzar.com',
    name: 'مدیر سیستم',
    role: 'SUPER_ADMIN',
    isActive: true,
  },
];

interface AdminAuthState {
  admin: AdminUser | null;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  can: (permission: AdminPermission) => boolean;
  role: AdminRole | null;
}

const AdminAuthContext = createContext<AdminAuthState | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AdminUser) : null;
  });

  const login = useCallback((email: string, _password: string) => {
    const found =
      DEFAULT_ADMINS.find((a) => a.email === email && a.isActive) ??
      ({ ...DEFAULT_ADMINS[0], email, name: email.split('@')[0] } as AdminUser);
    setAdmin(found);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(found));
    return true;
  }, []);

  const logout = useCallback(() => {
    setAdmin(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const can = useCallback(
    (permission: AdminPermission) => {
      if (!admin) return false;
      return ROLE_PERMISSIONS[admin.role].includes(permission);
    },
    [admin],
  );

  const value = useMemo(
    () => ({ admin, login, logout, can, role: admin?.role ?? null }),
    [admin, login, logout, can],
  );

  return (
    <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
}
