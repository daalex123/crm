-- Roles and Permissions Schema for CRM System
-- This file contains the database schema for implementing role-based access control

-- Create roles table
CREATE TABLE public.roles (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL UNIQUE,
    description text,
    is_system_role boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT roles_pkey PRIMARY KEY (id)
);

-- Create permissions table
CREATE TABLE public.permissions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL UNIQUE,
    resource text NOT NULL,
    action text NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT permissions_pkey PRIMARY KEY (id),
    CONSTRAINT permissions_resource_action_unique UNIQUE (resource, action)
);

-- Create role_permissions junction table
CREATE TABLE public.role_permissions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    role_id uuid NOT NULL,
    permission_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT role_permissions_pkey PRIMARY KEY (id),
    CONSTRAINT role_permissions_role_id_fkey FOREIGN KEY (role_id) REFERENCES public.roles(id) ON DELETE CASCADE,
    CONSTRAINT role_permissions_permission_id_fkey FOREIGN KEY (permission_id) REFERENCES public.permissions(id) ON DELETE CASCADE,
    CONSTRAINT role_permissions_unique UNIQUE (role_id, permission_id)
);

-- Create user_roles table to assign roles to users
CREATE TABLE public.user_roles (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    role_id uuid NOT NULL,
    assigned_by uuid,
    assigned_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone,
    is_active boolean DEFAULT true NOT NULL,
    CONSTRAINT user_roles_pkey PRIMARY KEY (id),
    CONSTRAINT user_roles_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
    CONSTRAINT user_roles_role_id_fkey FOREIGN KEY (role_id) REFERENCES public.roles(id) ON DELETE CASCADE,
    CONSTRAINT user_roles_assigned_by_fkey FOREIGN KEY (assigned_by) REFERENCES auth.users(id) ON DELETE SET NULL,
    CONSTRAINT user_roles_unique_active UNIQUE (user_id, role_id) DEFERRABLE INITIALLY DEFERRED
);

-- Create indexes for better performance
CREATE INDEX idx_roles_name ON public.roles(name);
CREATE INDEX idx_permissions_resource_action ON public.permissions(resource, action);
CREATE INDEX idx_role_permissions_role_id ON public.role_permissions(role_id);
CREATE INDEX idx_role_permissions_permission_id ON public.role_permissions(permission_id);
CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX idx_user_roles_role_id ON public.user_roles(role_id);
CREATE INDEX idx_user_roles_active ON public.user_roles(user_id, is_active) WHERE is_active = true;

-- Create updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_roles_updated_at BEFORE UPDATE ON roles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_permissions_updated_at BEFORE UPDATE ON permissions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default system roles
INSERT INTO public.roles (name, description, is_system_role) VALUES
('super_admin', 'Super Administrator with full system access', true),
('admin', 'Administrator with management capabilities', true),
('manager', 'Manager with team oversight capabilities', true),
('sales_rep', 'Sales Representative with customer management', true),
('viewer', 'Read-only access to assigned data', true);

-- Insert default permissions
INSERT INTO public.permissions (name, resource, action, description) VALUES
-- User Management
('users.create', 'users', 'create', 'Create new users'),
('users.read', 'users', 'read', 'View user information'),
('users.update', 'users', 'update', 'Update user information'),
('users.delete', 'users', 'delete', 'Delete users'),
('users.assign_roles', 'users', 'assign_roles', 'Assign roles to users'),

-- Customer Management
('customers.create', 'customers', 'create', 'Create new customers'),
('customers.read', 'customers', 'read', 'View customer information'),
('customers.update', 'customers', 'update', 'Update customer information'),
('customers.delete', 'customers', 'delete', 'Delete customers'),
('customers.read_all', 'customers', 'read_all', 'View all customers (not just own)'),

-- Contact Management
('contacts.create', 'contacts', 'create', 'Create new contacts'),
('contacts.read', 'contacts', 'read', 'View contact information'),
('contacts.update', 'contacts', 'update', 'Update contact information'),
('contacts.delete', 'contacts', 'delete', 'Delete contacts'),
('contacts.read_all', 'contacts', 'read_all', 'View all contacts (not just own)'),

-- Deal Management
('deals.create', 'deals', 'create', 'Create new deals'),
('deals.read', 'deals', 'read', 'View deal information'),
('deals.update', 'deals', 'update', 'Update deal information'),
('deals.delete', 'deals', 'delete', 'Delete deals'),
('deals.read_all', 'deals', 'read_all', 'View all deals (not just own)'),

-- Task Management
('tasks.create', 'tasks', 'create', 'Create new tasks'),
('tasks.read', 'tasks', 'read', 'View task information'),
('tasks.update', 'tasks', 'update', 'Update task information'),
('tasks.delete', 'tasks', 'delete', 'Delete tasks'),
('tasks.read_all', 'tasks', 'read_all', 'View all tasks (not just own)'),

-- Activity Management
('activities.read', 'activities', 'read', 'View activity information'),
('activities.read_all', 'activities', 'read_all', 'View all activities (not just own)'),

-- Dashboard Access
('dashboard.view', 'dashboard', 'view', 'Access to dashboard'),
('dashboard.view_all', 'dashboard', 'view_all', 'Access to organization-wide dashboard'),

-- Role Management
('roles.create', 'roles', 'create', 'Create new roles'),
('roles.read', 'roles', 'read', 'View role information'),
('roles.update', 'roles', 'update', 'Update role information'),
('roles.delete', 'roles', 'delete', 'Delete roles'),

-- Permission Management
('permissions.read', 'permissions', 'read', 'View permission information'),

-- Reports
('reports.view', 'reports', 'view', 'View reports'),
('reports.view_all', 'reports', 'view_all', 'View organization-wide reports');

-- Assign permissions to roles
-- Super Admin gets all permissions
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r, public.permissions p
WHERE r.name = 'super_admin';

-- Admin gets most permissions except super admin specific ones
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r, public.permissions p
WHERE r.name = 'admin'
AND p.name NOT IN ('users.delete', 'roles.delete');

-- Manager gets management permissions
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r, public.permissions p
WHERE r.name = 'manager'
AND p.name IN (
    'users.read', 'users.assign_roles',
    'customers.create', 'customers.read', 'customers.update', 'customers.read_all',
    'contacts.create', 'contacts.read', 'contacts.update', 'contacts.read_all',
    'deals.create', 'deals.read', 'deals.update', 'deals.read_all',
    'tasks.create', 'tasks.read', 'tasks.update', 'tasks.read_all',
    'activities.read', 'activities.read_all',
    'dashboard.view', 'dashboard.view_all',
    'reports.view', 'reports.view_all'
);

-- Sales Rep gets customer and deal management permissions
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r, public.permissions p
WHERE r.name = 'sales_rep'
AND p.name IN (
    'customers.create', 'customers.read', 'customers.update',
    'contacts.create', 'contacts.read', 'contacts.update',
    'deals.create', 'deals.read', 'deals.update',
    'tasks.create', 'tasks.read', 'tasks.update',
    'activities.read',
    'dashboard.view'
);

-- Viewer gets read-only permissions
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r, public.permissions p
WHERE r.name = 'viewer'
AND p.name IN (
    'customers.read',
    'contacts.read',
    'deals.read',
    'tasks.read',
    'activities.read',
    'dashboard.view'
);

-- Enable RLS on all tables
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
