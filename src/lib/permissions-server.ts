import { createClient } from '@/lib/supabase/server';
import { PermissionName, RoleName } from '@/types';

/**
 * Server-side permission checking with fallback for when RLS policies cause issues
 * This provides a more robust approach that doesn't rely on complex RLS policies
 */

/**
 * Check if the current user has a specific permission
 */
export async function hasPermission(permission: PermissionName): Promise<boolean> {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return false;
    }

    // Try the RPC function first
    try {
      const { data, error } = await supabase.rpc('user_has_permission', {
        permission_name: permission
      });

      if (!error && data === true) {
        return true;
      }
    } catch (rpcError) {
      console.log('RPC function failed, falling back to direct query');
    }

    // Fallback: Direct query without RPC
    const { data, error } = await supabase
      .from('user_roles')
      .select(`
        role_id,
        roles!inner(
          role_permissions(
            permission_id,
            permissions!inner(name)
          )
        )
      `)
      .eq('user_id', user.id)
      .eq('is_active', true);

    if (error) {
      console.error('Error checking permission:', error);
      return false;
    }

    // Check if any of the user's roles have the required permission
    return data?.some((userRole: any) => 
      userRole.roles.role_permissions?.some((rp: any) => 
        rp.permissions.name === permission
      )
    ) || false;

  } catch (error) {
    console.error('Error checking permission:', error);
    return false;
  }
}

/**
 * Check if the current user has any of the specified permissions
 */
export async function hasAnyPermission(permissions: PermissionName[]): Promise<boolean> {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return false;
    }

    // Try the RPC function first
    try {
      const { data, error } = await supabase.rpc('user_has_any_permission', {
        permission_names: permissions
      });

      if (!error && data === true) {
        return true;
      }
    } catch (rpcError) {
      console.log('RPC function failed, falling back to direct query');
    }

    // Fallback: Direct query without RPC
    const { data, error } = await supabase
      .from('user_roles')
      .select(`
        role_id,
        roles!inner(
          role_permissions(
            permission_id,
            permissions!inner(name)
          )
        )
      `)
      .eq('user_id', user.id)
      .eq('is_active', true);

    if (error) {
      console.error('Error checking permissions:', error);
      return false;
    }

    // Check if any of the user's roles have any of the required permissions
    return data?.some((userRole: any) => 
      userRole.roles.role_permissions?.some((rp: any) => 
        permissions.includes(rp.permissions.name)
      )
    ) || false;

  } catch (error) {
    console.error('Error checking permissions:', error);
    return false;
  }
}

/**
 * Get all roles for the current user
 */
export async function getUserRoles(): Promise<RoleName[]> {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return [];
    }

    // Try the RPC function first
    try {
      const { data, error } = await supabase.rpc('get_user_roles');

      if (!error && data) {
        return data.map((role: any) => role.role_name);
      }
    } catch (rpcError) {
      console.log('RPC function failed, falling back to direct query');
    }

    // Fallback: Direct query without RPC
    const { data, error } = await supabase
      .from('user_roles')
      .select(`
        role_id,
        roles!inner(name)
      `)
      .eq('user_id', user.id)
      .eq('is_active', true);

    if (error) {
      console.error('Error getting user roles:', error);
      return [];
    }

    return data?.map((userRole: any) => userRole.roles.name) || [];

  } catch (error) {
    console.error('Error getting user roles:', error);
    return [];
  }
}

/**
 * Get all permissions for the current user
 */
export async function getUserPermissions(): Promise<PermissionName[]> {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return [];
    }

    // Try the RPC function first
    try {
      const { data, error } = await supabase.rpc('get_user_permissions');

      if (!error && data) {
        return data.map((perm: any) => perm.permission_name);
      }
    } catch (rpcError) {
      console.log('RPC function failed, falling back to direct query');
    }

    // Fallback: Direct query without RPC
    const { data, error } = await supabase
      .from('user_roles')
      .select(`
        role_id,
        roles!inner(
          role_permissions(
            permission_id,
            permissions!inner(name)
          )
        )
      `)
      .eq('user_id', user.id)
      .eq('is_active', true);

    if (error) {
      console.error('Error getting user permissions:', error);
      return [];
    }

    const permissions = new Set<PermissionName>();
    data?.forEach((userRole: any) => {
      userRole.roles.role_permissions?.forEach((rp: any) => {
        permissions.add(rp.permissions.name);
      });
    });

    return Array.from(permissions);

  } catch (error) {
    console.error('Error getting user permissions:', error);
    return [];
  }
}

/**
 * Check if user has a specific role
 */
export async function hasRole(role: RoleName): Promise<boolean> {
  const userRoles = await getUserRoles();
  return userRoles.includes(role);
}

/**
 * Check if user has any of the specified roles
 */
export async function hasAnyRole(roles: RoleName[]): Promise<boolean> {
  const userRoles = await getUserRoles();
  return roles.some(role => userRoles.includes(role));
}

/**
 * Check if user is a super admin
 */
export async function isSuperAdmin(): Promise<boolean> {
  return hasRole('super_admin');
}

/**
 * Check if user is an admin (super admin or admin)
 */
export async function isAdmin(): Promise<boolean> {
  return hasAnyRole(['super_admin', 'admin']);
}

/**
 * Check if user is a manager or above
 */
export async function isManagerOrAbove(): Promise<boolean> {
  return hasAnyRole(['super_admin', 'admin', 'manager']);
}
