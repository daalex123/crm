import { useState, useEffect, useCallback } from 'react';
import { PermissionName, RoleName } from '@/types';
import { clientPermissionChecker } from '@/lib/permissions-client';

export interface UsePermissionsReturn {
  permissions: PermissionName[];
  roles: RoleName[];
  hasPermission: (permission: PermissionName) => boolean;
  hasAnyPermission: (permissions: PermissionName[]) => boolean;
  hasRole: (role: RoleName) => boolean;
  hasAnyRole: (roles: RoleName[]) => boolean;
  isSuperAdmin: () => boolean;
  isAdmin: () => boolean;
  isManagerOrAbove: () => boolean;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function usePermissions(): UsePermissionsReturn {
  const [permissions, setPermissions] = useState<PermissionName[]>([]);
  const [roles, setRoles] = useState<RoleName[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      await clientPermissionChecker.initialize();
      
      setPermissions(clientPermissionChecker.getPermissions());
      setRoles(clientPermissionChecker.getRoles());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load permissions');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const hasPermission = useCallback((permission: PermissionName): boolean => {
    return clientPermissionChecker.hasPermission(permission);
  }, []);

  const hasAnyPermission = useCallback((permissions: PermissionName[]): boolean => {
    return clientPermissionChecker.hasAnyPermission(permissions);
  }, []);

  const hasRole = useCallback((role: RoleName): boolean => {
    return clientPermissionChecker.hasRole(role);
  }, []);

  const hasAnyRole = useCallback((roles: RoleName[]): boolean => {
    return clientPermissionChecker.hasAnyRole(roles);
  }, []);

  const isSuperAdmin = useCallback((): boolean => {
    return clientPermissionChecker.isSuperAdmin();
  }, []);

  const isAdmin = useCallback((): boolean => {
    return clientPermissionChecker.isAdmin();
  }, []);

  const isManagerOrAbove = useCallback((): boolean => {
    return clientPermissionChecker.isManagerOrAbove();
  }, []);

  return {
    permissions,
    roles,
    hasPermission,
    hasAnyPermission,
    hasRole,
    hasAnyRole,
    isSuperAdmin,
    isAdmin,
    isManagerOrAbove,
    loading,
    error,
    refresh,
  };
}

/**
 * Hook for checking a specific permission
 */
export function usePermission(permission: PermissionName) {
  const { hasPermission, loading, error } = usePermissions();
  
  return {
    hasPermission: hasPermission(permission),
    loading,
    error,
  };
}

/**
 * Hook for checking multiple permissions
 */
export function useAnyPermission(permissions: PermissionName[]) {
  const { hasAnyPermission, loading, error } = usePermissions();
  
  return {
    hasAnyPermission: hasAnyPermission(permissions),
    loading,
    error,
  };
}

/**
 * Hook for checking a specific role
 */
export function useRole(role: RoleName) {
  const { hasRole, loading, error } = usePermissions();
  
  return {
    hasRole: hasRole(role),
    loading,
    error,
  };
}

/**
 * Hook for checking multiple roles
 */
export function useAnyRole(roles: RoleName[]) {
  const { hasAnyRole, loading, error } = usePermissions();
  
  return {
    hasAnyRole: hasAnyRole(roles),
    loading,
    error,
  };
}
