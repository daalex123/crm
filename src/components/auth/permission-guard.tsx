'use client';

import { ReactNode } from 'react';
import { usePermissions, usePermission, useAnyPermission, useRole, useAnyRole } from '@/hooks/usePermissions';
import { PermissionName, RoleName } from '@/types';
import { Spin, Alert } from 'antd';

interface PermissionGuardProps {
  children: ReactNode;
  permission?: PermissionName;
  permissions?: PermissionName[];
  role?: RoleName;
  roles?: RoleName[];
  fallback?: ReactNode;
  loading?: ReactNode;
  requireAll?: boolean; // If true, user must have ALL permissions/roles, not just any
}

export function PermissionGuard({
  children,
  permission,
  permissions,
  role,
  roles,
  fallback = null,
  loading = <Spin size="small" />,
  requireAll = false,
}: PermissionGuardProps) {
  const { loading: permissionsLoading, error } = usePermissions();

  // Single permission check
  if (permission) {
    const { hasPermission, loading: singleLoading } = usePermission(permission);
    
    if (singleLoading || permissionsLoading) {
      return <>{loading}</>;
    }
    
    if (error) {
      return <Alert message="Permission check failed" type="error" />;
    }
    
    return hasPermission ? <>{children}</> : <>{fallback}</>;
  }

  // Multiple permissions check
  if (permissions && permissions.length > 0) {
    const { hasAnyPermission, loading: multipleLoading } = useAnyPermission(permissions);
    
    if (multipleLoading || permissionsLoading) {
      return <>{loading}</>;
    }
    
    if (error) {
      return <Alert message="Permission check failed" type="error" />;
    }
    
    if (requireAll) {
      // Check if user has ALL permissions
      const { hasPermission } = usePermissions();
      const hasAllPermissions = permissions.every(perm => hasPermission(perm));
      return hasAllPermissions ? <>{children}</> : <>{fallback}</>;
    } else {
      // Check if user has ANY permission
      return hasAnyPermission ? <>{children}</> : <>{fallback}</>;
    }
  }

  // Single role check
  if (role) {
    const { hasRole, loading: roleLoading } = useRole(role);
    
    if (roleLoading || permissionsLoading) {
      return <>{loading}</>;
    }
    
    if (error) {
      return <Alert message="Permission check failed" type="error" />;
    }
    
    return hasRole ? <>{children}</> : <>{fallback}</>;
  }

  // Multiple roles check
  if (roles && roles.length > 0) {
    const { hasAnyRole, loading: rolesLoading } = useAnyRole(roles);
    
    if (rolesLoading || permissionsLoading) {
      return <>{loading}</>;
    }
    
    if (error) {
      return <Alert message="Permission check failed" type="error" />;
    }
    
    if (requireAll) {
      // Check if user has ALL roles
      const { hasRole } = usePermissions();
      const hasAllRoles = roles.every(role => hasRole(role));
      return hasAllRoles ? <>{children}</> : <>{fallback}</>;
    } else {
      // Check if user has ANY role
      return hasAnyRole ? <>{children}</> : <>{fallback}</>;
    }
  }

  // If no permission/role specified, render children
  return <>{children}</>;
}

/**
 * Higher-order component for permission-based rendering
 */
export function withPermission<P extends object>(
  Component: React.ComponentType<P>,
  permission: PermissionName,
  fallback?: ReactNode
) {
  return function PermissionWrappedComponent(props: P) {
    return (
      <PermissionGuard permission={permission} fallback={fallback}>
        <Component {...props} />
      </PermissionGuard>
    );
  };
}

/**
 * Higher-order component for role-based rendering
 */
export function withRole<P extends object>(
  Component: React.ComponentType<P>,
  role: RoleName,
  fallback?: ReactNode
) {
  return function RoleWrappedComponent(props: P) {
    return (
      <PermissionGuard role={role} fallback={fallback}>
        <Component {...props} />
      </PermissionGuard>
    );
  };
}

/**
 * Component for conditional rendering based on permissions
 */
export function ConditionalRender({
  children,
  permission,
  permissions,
  role,
  roles,
  requireAll = false,
}: Omit<PermissionGuardProps, 'fallback' | 'loading'>) {
  return (
    <PermissionGuard
      permission={permission}
      permissions={permissions}
      role={role}
      roles={roles}
      requireAll={requireAll}
      fallback={null}
    >
      {children}
    </PermissionGuard>
  );
}
