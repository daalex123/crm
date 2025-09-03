# Roles and Permissions Setup Guide

This guide will help you set up the roles and permissions system for your CRM application.

## 🗄️ Database Setup

### 1. Apply the Database Schema

Run the following SQL files in your Supabase SQL editor in this order:

1. **`database/create-users-table.sql`** - Creates the users table and syncs with auth.users
2. **`database/roles-schema.sql`** - Creates the roles, permissions, and user_roles tables
3. **`database/roles-rls-policies-fixed.sql`** - Sets up Row Level Security policies (fixed version)

> **⚠️ Important**: Use the `-fixed.sql` version to avoid infinite recursion issues with the RLS policies.

### 2. Verify the Setup

After running the SQL files, you should have:

- **5 system roles** created automatically:
  - `super_admin` - Full system access
  - `admin` - Management capabilities
  - `manager` - Team oversight
  - `sales_rep` - Customer management
  - `viewer` - Read-only access

- **25+ permissions** covering all CRM operations
- **Role-permission assignments** for each system role
- **RLS policies** ensuring data security

## 🔐 Default Role Permissions

### Super Admin
- **All permissions** - Complete system access
- Can manage all roles and users
- Can delete any data

### Admin
- **Most permissions** except:
  - Cannot delete users
  - Cannot delete system roles
- Can create and manage custom roles
- Can assign roles to users

### Manager
- **Team management permissions**:
  - View all customers, contacts, deals, tasks
  - Create and update customers, contacts, deals, tasks
  - Assign sales_rep and viewer roles
  - View organization-wide dashboard and reports

### Sales Rep
- **Customer management permissions**:
  - Create, read, update customers and contacts
  - Create, read, update deals and tasks
  - View own activities
  - Access personal dashboard

### Viewer
- **Read-only permissions**:
  - View customers, contacts, deals, tasks
  - View activities
  - Access dashboard

## 👥 User Role Assignment

### 1. Assign Initial Super Admin Role

After setting up the database, you need to assign the super admin role to your first user:

```sql
-- Replace 'your-user-id' with your actual user ID from auth.users
INSERT INTO public.user_roles (user_id, role_id, assigned_by)
SELECT 
  'your-user-id'::uuid,
  r.id,
  'your-user-id'::uuid
FROM public.roles r
WHERE r.name = 'super_admin';
```

### 2. Find Your User ID

You can find your user ID by:
1. Going to your Supabase dashboard
2. Navigate to Authentication > Users
3. Copy your user ID

## 🚀 Using the System

### 1. Access Role Management

- Navigate to **Roles** in the sidebar (requires `roles.read` permission)
- View all roles and their permissions
- Create custom roles (requires `roles.create` permission)
- Edit custom roles (requires `roles.update` permission)
- Delete custom roles (requires `roles.delete` permission)

### 2. Access User Management

- Navigate to **Users** in the sidebar (requires `users.read` permission)
- View all users and their assigned roles
- Assign roles to users (requires `users.assign_roles` permission)
- Remove roles from users

### 3. Permission-Based UI

The system automatically shows/hides UI elements based on user permissions:

- **Buttons and actions** are hidden if user lacks permission
- **Navigation items** are filtered by permissions
- **Data access** is restricted by RLS policies

## 🔧 Customization

### 1. Creating Custom Roles

1. Go to **Roles** page
2. Click **Create Role**
3. Enter role name and description
4. Select permissions for the role
5. Save the role

### 2. Adding New Permissions

To add new permissions, you'll need to:

1. **Add to database**:
```sql
INSERT INTO public.permissions (name, resource, action, description)
VALUES ('new_feature.create', 'new_feature', 'create', 'Create new feature items');
```

2. **Update TypeScript types** in `src/types/index.ts`:
```typescript
export type PermissionName = 
  | 'existing.permission'
  | 'new_feature.create'  // Add new permission
  | 'new_feature.read'
  | 'new_feature.update'
  | 'new_feature.delete';
```

3. **Update permission checker** in `src/lib/permissions.ts`:
```typescript
export const Permissions = {
  // ... existing permissions
  canCreateNewFeature: () => hasPermission('new_feature.create'),
  canReadNewFeature: () => hasPermission('new_feature.read'),
  // ... etc
};
```

### 3. Using Permissions in Components

```typescript
import { PermissionGuard } from '@/components/auth/permission-guard';
import { usePermissions } from '@/hooks/usePermissions';

// Hide/show entire components
<PermissionGuard permission="customers.create">
  <Button>Create Customer</Button>
</PermissionGuard>

// Check multiple permissions
<PermissionGuard permissions={['customers.create', 'customers.update']}>
  <CustomerForm />
</PermissionGuard>

// Check roles
<PermissionGuard role="admin">
  <AdminPanel />
</PermissionGuard>

// Using hooks in components
function MyComponent() {
  const { hasPermission, hasRole } = usePermissions();
  
  if (hasPermission('customers.create')) {
    return <CreateCustomerButton />;
  }
  
  if (hasRole('admin')) {
    return <AdminPanel />;
  }
  
  return <div>No access</div>;
}
```

## 🏗️ Architecture

### Client/Server Separation

The permission system is designed with a clear separation between client and server:

#### **Server-Side (`src/lib/permissions.ts`)**
- Used in API routes and middleware
- Uses Supabase server client with `next/headers`
- Secure permission checking for data operations
- Used in: API routes, middleware, server components

#### **Client-Side (`src/lib/permissions-client.ts`)**
- Used in React components and client-side code
- Uses Supabase client for browser environment
- UI permission checking and conditional rendering
- Used in: React components, hooks, client-side logic

#### **React Hooks (`src/hooks/usePermissions.ts`)**
- Provides easy permission checking in components
- Automatically initializes client-side permission checker
- Returns reactive permission state
- Used in: React components for conditional rendering

## 🛡️ Security Features

### 1. Row Level Security (RLS)

- **User isolation**: Users only see their own data
- **Role-based access**: Permissions control what users can do
- **System role protection**: System roles cannot be modified
- **Self-protection**: Users cannot remove their own super admin role

### 2. API Security

- **Permission checks**: All API routes verify user permissions
- **User authentication**: All routes require valid authentication
- **Data filtering**: Queries automatically filter by user_id

### 3. Client-Side Security

- **Permission hooks**: React hooks for permission checking
- **Conditional rendering**: UI elements hidden based on permissions
- **Route protection**: Pages protected by permission guards

## 🔍 Troubleshooting

### Common Issues

1. **"Infinite recursion detected in policy" error**
   - **Cause**: RLS policies are creating circular dependencies
   - **Complete Fix**: Run `database/complete-fix-recursion.sql` in your Supabase SQL editor
   - **Quick Fix**: Run `database/fix-infinite-recursion.sql` in your Supabase SQL editor
   - **Alternative**: Use the fixed RLS policies file (`roles-rls-policies-fixed.sql`)
   - **What it does**: Removes ALL problematic policies and creates simplified ones that don't cause recursion

2. **"new row violates row-level security policy" error when assigning roles**
   - **Cause**: Missing INSERT policies for user_roles table
   - **Quick Fix**: Run `database/fix-insert-policies.sql` in your Supabase SQL editor
   - **Complete Fix**: Run `database/emergency-fix-users.sql` (updated version)
   - **What it does**: Adds INSERT, UPDATE, DELETE policies for all roles/permissions tables

3. **"Insufficient permissions" error**
   - Check if user has the required role
   - Verify role has the required permission
   - Ensure user is authenticated

4. **"Role not found" error**
   - Check if role exists in database
   - Verify role name spelling
   - Ensure role is active

5. **"Cannot modify system role" error**
   - System roles are protected from modification
   - Create custom roles instead
   - Use role permissions to control access

6. **"Users not showing in users list" issue**
   - **Cause**: Users table doesn't exist or is empty
   - **Fix**: Run `database/create-users-table.sql` in your Supabase SQL editor
   - **What it does**: Creates users table and syncs existing auth users
   - **Note**: New users will be automatically added when they sign up

### Debugging

1. **Check user permissions**:
```sql
SELECT p.name, p.resource, p.action
FROM public.user_roles ur
JOIN public.roles r ON ur.role_id = r.id
JOIN public.role_permissions rp ON r.id = rp.role_id
JOIN public.permissions p ON rp.permission_id = p.id
WHERE ur.user_id = 'your-user-id' AND ur.is_active = true;
```

2. **Check user roles**:
```sql
SELECT r.name, r.description
FROM public.user_roles ur
JOIN public.roles r ON ur.role_id = r.id
WHERE ur.user_id = 'your-user-id' AND ur.is_active = true;
```

## 📚 API Reference

### Roles API

- `GET /api/roles` - List all roles
- `POST /api/roles` - Create new role
- `GET /api/roles/[id]` - Get specific role
- `PUT /api/roles/[id]` - Update role
- `DELETE /api/roles/[id]` - Delete role

### Permissions API

- `GET /api/permissions` - List all permissions

### Users API

- `GET /api/users` - List all users
- `GET /api/users/[id]/roles` - Get user roles
- `POST /api/users/[id]/roles` - Assign role to user
- `DELETE /api/users/[id]/roles` - Remove role from user

## 🎯 Best Practices

1. **Principle of Least Privilege**: Give users only the permissions they need
2. **Role Hierarchy**: Use role inheritance for common permission sets
3. **Regular Audits**: Periodically review user roles and permissions
4. **Documentation**: Document custom roles and their purposes
5. **Testing**: Test permission changes in development first

## 🔄 Migration from Existing System

If you're migrating from an existing system:

1. **Map existing roles** to new role structure
2. **Create custom roles** for any missing permission combinations
3. **Assign roles** to existing users
4. **Update application code** to use new permission system
5. **Test thoroughly** before deploying to production

For more information, visit the [Supabase Documentation](https://supabase.com/docs).
