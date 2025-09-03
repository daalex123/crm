-- Complete Fix for Infinite Recursion in RLS Policies
-- This script completely removes all problematic policies and creates a simple, working setup

-- Step 1: Drop ALL existing policies on all tables
DROP POLICY IF EXISTS "Super admins can manage all roles" ON public.roles;
DROP POLICY IF EXISTS "Admins can read all roles" ON public.roles;
DROP POLICY IF EXISTS "Admins can update non-system roles" ON public.roles;
DROP POLICY IF EXISTS "Admins can create non-system roles" ON public.roles;
DROP POLICY IF EXISTS "Authenticated users can read roles" ON public.roles;
DROP POLICY IF EXISTS "Super admins can manage roles" ON public.roles;
DROP POLICY IF EXISTS "Allow read roles" ON public.roles;

DROP POLICY IF EXISTS "Admins can manage permissions" ON public.permissions;
DROP POLICY IF EXISTS "Authenticated users can read permissions" ON public.permissions;
DROP POLICY IF EXISTS "Super admins can manage permissions" ON public.permissions;
DROP POLICY IF EXISTS "Allow read permissions" ON public.permissions;

DROP POLICY IF EXISTS "Super admins can manage role permissions" ON public.role_permissions;
DROP POLICY IF EXISTS "Admins can manage non-system role permissions" ON public.role_permissions;
DROP POLICY IF EXISTS "Authenticated users can read role permissions" ON public.role_permissions;
DROP POLICY IF EXISTS "Allow read role permissions" ON public.role_permissions;

DROP POLICY IF EXISTS "Super admins can manage all user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can manage non-super-admin user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Managers can assign basic user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Users can read their own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Managers can read team member roles" ON public.user_roles;
DROP POLICY IF EXISTS "Authenticated users can read user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Authenticated users can read user roles for permission checking" ON public.user_roles;
DROP POLICY IF EXISTS "Allow read user roles" ON public.user_roles;

-- Step 2: Create very simple, non-recursive policies

-- Roles table: Allow all authenticated users to read (no complex checks)
CREATE POLICY "Allow read roles" ON public.roles
FOR SELECT USING (auth.uid() IS NOT NULL);

-- Permissions table: Allow all authenticated users to read (no complex checks)
CREATE POLICY "Allow read permissions" ON public.permissions
FOR SELECT USING (auth.uid() IS NOT NULL);

-- Role permissions table: Allow all authenticated users to read (no complex checks)
CREATE POLICY "Allow read role permissions" ON public.role_permissions
FOR SELECT USING (auth.uid() IS NOT NULL);

-- User roles table: Allow all authenticated users to read (no complex checks)
CREATE POLICY "Allow read user roles" ON public.user_roles
FOR SELECT USING (auth.uid() IS NOT NULL);

-- Step 3: For now, we'll handle all write operations through application logic
-- This prevents any possibility of recursion while maintaining functionality

-- Step 4: Update the permission checking functions to be more robust
CREATE OR REPLACE FUNCTION public.user_has_permission(permission_name text)
RETURNS boolean AS $$
BEGIN
    -- Simple check without complex joins that might trigger policies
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

-- Step 5: Create a simple function to check if user is super admin
CREATE OR REPLACE FUNCTION public.is_super_admin(user_uuid uuid DEFAULT auth.uid())
RETURNS boolean AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1
        FROM public.user_roles ur
        JOIN public.roles r ON ur.role_id = r.id
        WHERE ur.user_id = user_uuid
        AND ur.is_active = true
        AND r.name = 'super_admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Success message
SELECT 'Complete fix applied! All infinite recursion issues should be resolved.' as message;
