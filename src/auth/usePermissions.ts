import { useAuth } from './AuthContext';
import type { Action, Resource } from '../types/user';

export function usePermissions() {
  const { user, isLoading, can } = useAuth();

  const canAccess = (resource: Resource): boolean => {
    return can(resource, 'view');
  };

  return {
    permissions: user?.permissions ?? null,
    can,
    canAccess,
    isLoading,
  };
}
