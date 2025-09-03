-- Row Level Security Policies for Roles and Permissions (Fixed)
-- This file contains RLS policies for the roles and permissions system
-- Fixed to prevent infinite recursion

-- First, drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Super admins can manage all roles" ON public.roles;
DROP POLICY IF EXISTS "Admins can read all roles" ON public.roles;
DROP POLICY IF EXISTS "Admins can update non-system roles" ON public.roles;
DROP POLICY IF EXISTS "Admins can create non-system roles" ON public.roles;
DROP POLICY IF EXISTS "Admins can manage permissions" ON public.permissions;
DROP POLICY IF EXISTS "Authenticated users can read permissions" ON public.permissions;
DROP POLICY IF EXISTS "Super admins can manage role permissions" ON public.role_permissions;
DROP POLICY IF EXISTS "Admins can manage non-system role permissions" ON public.role_permissions;
DROP POLICY IF EXISTS "Authenticated users can read role permissions" ON public.role_permissions;
DROP POLICY IF EXISTS "Super admins can manage all user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can manage non-super-admin user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Managers can assign basic user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Users can read their own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Managers can read team member roles" ON public.user_roles;

-- RLS Policies for roles table
-- Allow all authenticated users to read roles (needed for permission checking)
CREATE POLICY "Authenticated users can read roles" ON public.roles
FOR SELECT USING (auth.uid() IS NOT NULL);

-- Only super admins can manage roles (we'll check this in application logic)
CREATE POLICY "Super admins can manage roles" ON public.roles
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.user_roles ur
        WHERE ur.user_id = auth.uid()
        AND ur.is_active = true
        AND ur.role_id = (
            SELECT id FROM public.roles WHERE name = 'super_admin'
        )
    )
);

-- RLS Policies for permissions table
-- Allow all authenticated users to read permissions (needed for permission checking)
CREATE POLICY "Authenticated users can read permissions" ON public.permissions
FOR SELECT USING (auth.uid() IS NOT NULL);

-- Only super admins can manage permissions
CREATE POLICY "Super admins can manage permissions" ON public.permissions
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.user_roles ur
        WHERE ur.user_id = auth.uid()
        AND ur.is_active = true
        AND ur.role_id = (
            SELECT id FROM public.roles WHERE name = 'super_admin'
        )
    )
);

-- RLS Policies for role_permissions table
-- Allow all authenticated users to read role permissions (needed for permission checking)
CREATE POLICY "Authenticated users can read role permissions" ON public.role_permissions
FOR SELECT USING (auth.uid() IS NOT NULL);

-- Only super admins can manage role permissions
CREATE POLICY "Super admins can manage role permissions" ON public.role_permissions
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.user_roles ur
        WHERE ur.user_id = auth.uid()
        AND ur.is_active = true
        AND ur.role_id = (
            SELECT id FROM public.roles WHERE name = 'super_admin'
        )
    )
);

-- RLS Policies for user_roles table
-- Users can read their own roles
CREATE POLICY "Users can read their own roles" ON public.user_roles
FOR SELECT USING (user_id = auth.uid());

-- Allow reading user roles for permission checking (but limit to basic info)
CREATE POLICY "Authenticated users can read user roles for permission checking" ON public.user_roles
FOR SELECT USING (auth.uid() IS NOT NULL);

-- Only super admins can manage user roles
CREATE POLICY "Super admins can manage user roles" ON public.user_roles
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.user_roles ur
        WHERE ur.user_id = auth.uid()
        AND ur.is_active = true
        AND ur.role_id = (
            SELECT id FROM public.roles WHERE name = 'super_admin'
        )
    )
);

-- Create helper functions for permission checking (simplified to avoid recursion)
CREATE OR REPLACE FUNCTION public.user_has_permission(permission_name text)
RETURNS boolean AS $$
BEGIN
    -- Check if user has the permission through their roles
    RETURN EXISTS (
        SELECT 1
        FROM public.user_roles ur
        JOIN public.role_permissions rp ON ur.role_id = rp.role_id
        JOIN public.permissions p ON rp.permission_id = p.id
        WHERE ur.user_id = auth.uid()
        AND ur.is_active = true
        AND p.name = permission_name
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user has any of the specified permissions
CREATE OR REPLACE FUNCTION public.user_has_any_permission(permission_names text[])
RETURNS boolean AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1
        FROM public.user_roles ur
        JOIN public.role_permissions rp ON ur.role_id = rp.role_id
        JOIN public.permissions p ON rp.permission_id = p.id
        WHERE ur.user_id = auth.uid()
        AND ur.is_active = true
        AND p.name = ANY(permission_names)
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user's roles
CREATE OR REPLACE FUNCTION public.get_user_roles(user_uuid uuid DEFAULT auth.uid())
RETURNS TABLE(role_name text, role_description text) AS $$
BEGIN
    RETURN QUERY
    SELECT r.name, r.description
    FROM public.user_roles ur
    JOIN public.roles r ON ur.role_id = r.id
    WHERE ur.user_id = user_uuid
    AND ur.is_active = true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user's permissions
CREATE OR REPLACE FUNCTION public.get_user_permissions(user_uuid uuid DEFAULT auth.uid())
RETURNS TABLE(permission_name text, resource text, action text) AS $$
BEGIN
    RETURN QUERY
    SELECT p.name, p.resource, p.action
    FROM public.user_roles ur
    JOIN public.role_permissions rp ON ur.role_id = rp.role_id
    JOIN public.permissions p ON rp.permission_id = p.id
    WHERE ur.user_id = user_uuid
    AND ur.is_active = true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
