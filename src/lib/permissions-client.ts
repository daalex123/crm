import { createClient } from '@/lib/supabase/client';
import { PermissionName, RoleName } from '@/types';

/**
 * Client-side permission checking functions
 * These should be used in React components and client-side code
 */
export class ClientPermissionChecker {
  private permissions: PermissionName[] = [];
  private roles: RoleName[] = [];
  private initialized = false;

  async initialize() {
    if (this.initialized) return;
    
    try {
      const supabase = createClient();
      
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        this.permissions = [];
        this.roles = [];
        this.initialized = true;
        return;
      }

      // Get user roles
      const { data: rolesData, error: rolesError } = await supabase.rpc('get_user_roles');
      if (rolesError) {
        console.error('Error getting user roles:', rolesError);
        // If the error is about missing function or table, set empty array
        if (rolesError.message.includes('function get_user_roles') || 
            rolesError.message.includes('relation "user_roles" does not exist')) {
          this.roles = [];
        } else {
          this.roles = [];
        }
      } else {
        this.roles = rolesData?.map((role: any) => role.role_name) || [];
      }

      // Get user permissions
      const { data: permissionsData, error: permissionsError } = await supabase.rpc('get_user_permissions');
      if (permissionsError) {
        console.error('Error getting user permissions:', permissionsError);
        // If the error is about missing function or table, set empty array
        if (permissionsError.message.includes('function get_user_permissions') || 
            permissionsError.message.includes('relation "user_roles" does not exist')) {
          this.permissions = [];
        } else {
          this.permissions = [];
        }
      } else {
        this.permissions = permissionsData?.map((perm: any) => perm.permission_name) || [];
      }

      this.initialized = true;
    } catch (error) {
      console.error('Error initializing permission checker:', error);
      this.permissions = [];
      this.roles = [];
      this.initialized = true;
    }
  }

  hasPermission(permission: PermissionName): boolean {
    return this.permissions.includes(permission);
  }

  hasAnyPermission(permissions: PermissionName[]): boolean {
    return permissions.some(permission => this.permissions.includes(permission));
  }

  hasRole(role: RoleName): boolean {
    return this.roles.includes(role);
  }

  hasAnyRole(roles: RoleName[]): boolean {
    return roles.some(role => this.roles.includes(role));
  }

  isSuperAdmin(): boolean {
    return this.hasRole('super_admin');
  }

  isAdmin(): boolean {
    return this.hasAnyRole(['super_admin', 'admin']);
  }

  isManagerOrAbove(): boolean {
    return this.hasAnyRole(['super_admin', 'admin', 'manager']);
  }

  getPermissions(): PermissionName[] {
    return [...this.permissions];
  }

  getRoles(): RoleName[] {
    return [...this.roles];
  }
}

// Create a singleton instance for client-side use
export const clientPermissionChecker = new ClientPermissionChecker();

/**
 * Client-side permission checking functions
 */
export async function hasPermissionClient(permission: PermissionName): Promise<boolean> {
  await clientPermissionChecker.initialize();
  return clientPermissionChecker.hasPermission(permission);
}

export async function hasAnyPermissionClient(permissions: PermissionName[]): Promise<boolean> {
  await clientPermissionChecker.initialize();
  return clientPermissionChecker.hasAnyPermission(permissions);
}

export async function hasRoleClient(role: RoleName): Promise<boolean> {
  await clientPermissionChecker.initialize();
  return clientPermissionChecker.hasRole(role);
}

export async function hasAnyRoleClient(roles: RoleName[]): Promise<boolean> {
  await clientPermissionChecker.initialize();
  return clientPermissionChecker.hasAnyRole(roles);
}

export async function isSuperAdminClient(): Promise<boolean> {
  await clientPermissionChecker.initialize();
  return clientPermissionChecker.isSuperAdmin();
}

export async function isAdminClient(): Promise<boolean> {
  await clientPermissionChecker.initialize();
  return clientPermissionChecker.isAdmin();
}

export async function isManagerOrAboveClient(): Promise<boolean> {
  await clientPermissionChecker.initialize();
  return clientPermissionChecker.isManagerOrAbove();
}

export async function getUserRolesClient(): Promise<RoleName[]> {
  await clientPermissionChecker.initialize();
  return clientPermissionChecker.getRoles();
}

export async function getUserPermissionsClient(): Promise<PermissionName[]> {
  await clientPermissionChecker.initialize();
  return clientPermissionChecker.getPermissions();
}
