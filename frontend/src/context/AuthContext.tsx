import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { User, UserProfile } from '../types';
import * as userService from '../services/user.service';
import * as authService from '../services/auth.service';

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  login: (phone: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  loginWithOtp: (phone: string, code: string) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

const USER_KEY = 'miladzar_user';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  });
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    if (!user) {
      setProfile(null);
      return;
    }
    const p = await userService.getProfile(user.id);
    setProfile(p);
  }, [user]);

  useEffect(() => {
    refreshProfile().finally(() => setLoading(false));
  }, [refreshProfile]);

  const establishSession = useCallback(async (u: User) => {
    setUser(u);
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    const p = await userService.getProfile(u.id);
    setProfile(p);
  }, []);

  const login = useCallback(async (phone: string, password: string) => {
    const u = await authService.loginWithCredentials(phone, password);
    await establishSession(u);
  }, [establishSession]);

  const register = useCallback(async (username: string, password: string) => {
    const u = await authService.registerWithCredentials(username, password);
    await establishSession(u);
  }, [establishSession]);

  const loginWithOtp = useCallback(async (phone: string, code: string) => {
    const u = await authService.verifyOtp(phone, code);
    await establishSession(u);
  }, [establishSession]);

  const logout = useCallback(() => {
    setUser(null);
    setProfile(null);
    localStorage.removeItem(USER_KEY);
  }, []);

  const updateProfile = useCallback(
    async (data: Partial<UserProfile>) => {
      if (!user) return;
      const updated = await userService.updateProfile(user.id, data);
      setProfile(updated);
    },
    [user],
  );

  const value = useMemo(
    () => ({
      user,
      profile,
      loading,
      login,
      register,
      loginWithOtp,
      logout,
      refreshProfile,
      updateProfile,
    }),
    [user, profile, loading, login, register, loginWithOtp, logout, refreshProfile, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
