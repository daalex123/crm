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

/**
 * Permission checking for common operations
 */
export const Permissions = {
  // User Management
  canCreateUsers: () => hasPermission('users.create'),
  canReadUsers: () => hasPermission('users.read'),
  canUpdateUsers: () => hasPermission('users.update'),
  canDeleteUsers: () => hasPermission('users.delete'),
  canAssignRoles: () => hasPermission('users.assign_roles'),

  // Customer Management
  canCreateCustomers: () => hasPermission('customers.create'),
  canReadCustomers: () => hasPermission('customers.read'),
  canUpdateCustomers: () => hasPermission('customers.update'),
  canDeleteCustomers: () => hasPermission('customers.delete'),
  canReadAllCustomers: () => hasPermission('customers.read_all'),

  // Contact Management
  canCreateContacts: () => hasPermission('contacts.create'),
  canReadContacts: () => hasPermission('contacts.read'),
  canUpdateContacts: () => hasPermission('contacts.update'),
  canDeleteContacts: () => hasPermission('contacts.delete'),
  canReadAllContacts: () => hasPermission('contacts.read_all'),

  // Deal Management
  canCreateDeals: () => hasPermission('deals.create'),
  canReadDeals: () => hasPermission('deals.read'),
  canUpdateDeals: () => hasPermission('deals.update'),
  canDeleteDeals: () => hasPermission('deals.delete'),
  canReadAllDeals: () => hasPermission('deals.read_all'),

  // Task Management
  canCreateTasks: () => hasPermission('tasks.create'),
  canReadTasks: () => hasPermission('tasks.read'),
  canUpdateTasks: () => hasPermission('tasks.update'),
  canDeleteTasks: () => hasPermission('tasks.delete'),
  canReadAllTasks: () => hasPermission('tasks.read_all'),

  // Activity Management
  canReadActivities: () => hasPermission('activities.read'),
  canReadAllActivities: () => hasPermission('activities.read_all'),

  // Dashboard Access
  canViewDashboard: () => hasPermission('dashboard.view'),
  canViewAllDashboard: () => hasPermission('dashboard.view_all'),

  // Role Management
  canCreateRoles: () => hasPermission('roles.create'),
  canReadRoles: () => hasPermission('roles.read'),
  canUpdateRoles: () => hasPermission('roles.update'),
  canDeleteRoles: () => hasPermission('roles.delete'),

  // Department Management
  canCreateDepartments: () => hasPermission('departments.create'),
  canReadDepartments: () => hasPermission('departments.read'),
  canUpdateDepartments: () => hasPermission('departments.update'),
  canDeleteDepartments: () => hasPermission('departments.delete'),
  canAssignUsersToDepartments: () => hasPermission('departments.assign_users'),

  // Permission Management
  canReadPermissions: () => hasPermission('permissions.read'),

  // Reports
  canViewReports: () => hasPermission('reports.view'),
  canViewAllReports: () => hasPermission('reports.view_all'),
};
