import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { signIn as apiSignIn, getCurrentUser } from '../api/auth';
import { setToken, getToken, removeToken } from '../api/client';
import type { User, Permissions, Resource, Action } from '../types/user';

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  can: (resource: Resource, action: Action) => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  const fetchCurrentUser = useCallback(async () => {
    try {
      const userData = await getCurrentUser();
      setUser(userData);
      setIsAuthenticated(true);
    } catch (error) {
      const isApiError = error && typeof error === 'object' && 'status' in error;
      const isUnauthorized = isApiError && (error as { status: number }).status === 401;

      if (isUnauthorized) {
        await removeToken();
      }
      setUser(null);
      setIsAuthenticated(false);
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      const token = await getToken();
      if (token) {
        await fetchCurrentUser();
      }
      setIsLoading(false);
    };
    init();
  }, [fetchCurrentUser]);

  const login = async (username: string, password: string) => {
    const response = await apiSignIn({ login: username, password });
    await setToken(response.accessToken);
    await fetchCurrentUser();
  };

  const logout = async () => {
    await removeToken();
    setIsAuthenticated(false);
    setUser(null);
  };

  const can = useCallback((resource: Resource, action: Action): boolean => {
    if (!user?.permissions) return false;
    const perms = user.permissions[resource];
    if (!perms) return false;
    return perms[action] ?? false;
  }, [user?.permissions]);

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, user, login, logout, can }}>
      {children}
    </AuthContext.Provider>
  );
}
