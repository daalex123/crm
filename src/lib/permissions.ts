// Re-export the robust server-side permission functions
export {
  hasPermission,
  hasAnyPermission,
  getUserRoles,
  getUserPermissions,
  hasRole,
  hasAnyRole,
  isSuperAdmin,
  isAdmin,
  isManagerOrAbove
} from './permissions-server';

// Import client-side permission checker
import { ClientPermissionChecker } from './permissions-client';

// Create a singleton instance for client-side use
const clientPermissionChecker = new ClientPermissionChecker();

/**
 * Permission checking for common operations
 */
export const Permissions = {
  // User Management
  canCreateUsers: () => clientPermissionChecker.hasPermission('users.create'),
  canReadUsers: () => clientPermissionChecker.hasPermission('users.read'),
  canUpdateUsers: () => clientPermissionChecker.hasPermission('users.update'),
  canDeleteUsers: () => clientPermissionChecker.hasPermission('users.delete'),
  canAssignRoles: () => clientPermissionChecker.hasPermission('users.assign_roles'),

  // Customer Management
  canCreateCustomers: () => clientPermissionChecker.hasPermission('customers.create'),
  canReadCustomers: () => clientPermissionChecker.hasPermission('customers.read'),
  canUpdateCustomers: () => clientPermissionChecker.hasPermission('customers.update'),
  canDeleteCustomers: () => clientPermissionChecker.hasPermission('customers.delete'),
  canReadAllCustomers: () => clientPermissionChecker.hasPermission('customers.read_all'),

  // Contact Management
  canCreateContacts: () => clientPermissionChecker.hasPermission('contacts.create'),
  canReadContacts: () => clientPermissionChecker.hasPermission('contacts.read'),
  canUpdateContacts: () => clientPermissionChecker.hasPermission('contacts.update'),
  canDeleteContacts: () => clientPermissionChecker.hasPermission('contacts.delete'),
  canReadAllContacts: () => clientPermissionChecker.hasPermission('contacts.read_all'),

  // Deal Management
  canCreateDeals: () => clientPermissionChecker.hasPermission('deals.create'),
  canReadDeals: () => clientPermissionChecker.hasPermission('deals.read'),
  canUpdateDeals: () => clientPermissionChecker.hasPermission('deals.update'),
  canDeleteDeals: () => clientPermissionChecker.hasPermission('deals.delete'),
  canReadAllDeals: () => clientPermissionChecker.hasPermission('deals.read_all'),

  // Task Management
  canCreateTasks: () => clientPermissionChecker.hasPermission('tasks.create'),
  canReadTasks: () => clientPermissionChecker.hasPermission('tasks.read'),
  canUpdateTasks: () => clientPermissionChecker.hasPermission('tasks.update'),
  canDeleteTasks: () => clientPermissionChecker.hasPermission('tasks.delete'),
  canReadAllTasks: () => clientPermissionChecker.hasPermission('tasks.read_all'),

  // Activity Management
  canReadActivities: () => clientPermissionChecker.hasPermission('activities.read'),
  canReadAllActivities: () => clientPermissionChecker.hasPermission('activities.read_all'),

  // Dashboard Access
  canViewDashboard: () => clientPermissionChecker.hasPermission('dashboard.view'),
  canViewAllDashboard: () => clientPermissionChecker.hasPermission('dashboard.view_all'),

  // Role Management
  canCreateRoles: () => clientPermissionChecker.hasPermission('roles.create'),
  canReadRoles: () => clientPermissionChecker.hasPermission('roles.read'),
  canUpdateRoles: () => clientPermissionChecker.hasPermission('roles.update'),
  canDeleteRoles: () => clientPermissionChecker.hasPermission('roles.delete'),

  // Department Management
  canCreateDepartments: () => clientPermissionChecker.hasPermission('departments.create'),
  canReadDepartments: () => clientPermissionChecker.hasPermission('departments.read'),
  canUpdateDepartments: () => clientPermissionChecker.hasPermission('departments.update'),
  canDeleteDepartments: () => clientPermissionChecker.hasPermission('departments.delete'),
  canAssignUsersToDepartments: () => clientPermissionChecker.hasPermission('departments.assign_users'),

  // Permission Management
  canReadPermissions: () => clientPermissionChecker.hasPermission('permissions.read'),

  // Reports
  canViewReports: () => clientPermissionChecker.hasPermission('reports.view'),
  canViewAllReports: () => clientPermissionChecker.hasPermission('reports.view_all'),
};
