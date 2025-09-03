-- Row Level Security Policies for Roles and Permissions
-- This file contains RLS policies for the roles and permissions system

-- RLS Policies for roles table
-- Super admins can manage all roles
CREATE POLICY "Super admins can manage all roles" ON public.roles
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.user_roles ur
        JOIN public.roles r ON ur.role_id = r.id
        WHERE ur.user_id = auth.uid()
        AND ur.is_active = true
        AND r.name = 'super_admin'
    )
);

-- Admins can read all roles but only update non-system roles
CREATE POLICY "Admins can read all roles" ON public.roles
FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.user_roles ur
        JOIN public.roles r ON ur.role_id = r.id
        WHERE ur.user_id = auth.uid()
        AND ur.is_active = true
        AND r.name IN ('super_admin', 'admin')
    )
);

CREATE POLICY "Admins can update non-system roles" ON public.roles
FOR UPDATE USING (
    EXISTS (
        SELECT 1 FROM public.user_roles ur
        JOIN public.roles r ON ur.role_id = r.id
        WHERE ur.user_id = auth.uid()
        AND ur.is_active = true
        AND r.name IN ('super_admin', 'admin')
    )
    AND is_system_role = false
);

CREATE POLICY "Admins can create non-system roles" ON public.roles
FOR INSERT WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.user_roles ur
        JOIN public.roles r ON ur.role_id = r.id
        WHERE ur.user_id = auth.uid()
        AND ur.is_active = true
        AND r.name IN ('super_admin', 'admin')
    )
    AND is_system_role = false
);

-- RLS Policies for permissions table
-- Super admins and admins can manage all permissions
CREATE POLICY "Admins can manage permissions" ON public.permissions
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.user_roles ur
        JOIN public.roles r ON ur.role_id = r.id
        WHERE ur.user_id = auth.uid()
        AND ur.is_active = true
        AND r.name IN ('super_admin', 'admin')
    )
);

-- All authenticated users can read permissions (needed for permission checks)
CREATE POLICY "Authenticated users can read permissions" ON public.permissions
FOR SELECT USING (auth.uid() IS NOT NULL);

-- RLS Policies for role_permissions table
-- Super admins can manage all role-permission assignments
CREATE POLICY "Super admins can manage role permissions" ON public.role_permissions
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.user_roles ur
        JOIN public.roles r ON ur.role_id = r.id
        WHERE ur.user_id = auth.uid()
        AND ur.is_active = true
        AND r.name = 'super_admin'
    )
);

-- Admins can manage role-permission assignments for non-system roles
CREATE POLICY "Admins can manage non-system role permissions" ON public.role_permissions
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.user_roles ur
        JOIN public.roles r ON ur.role_id = r.id
        WHERE ur.user_id = auth.uid()
        AND ur.is_active = true
        AND r.name IN ('super_admin', 'admin')
    )
    AND EXISTS (
        SELECT 1 FROM public.roles r
        WHERE r.id = role_permissions.role_id
        AND r.is_system_role = false
    )
);

-- All authenticated users can read role-permission assignments (needed for permission checks)
CREATE POLICY "Authenticated users can read role permissions" ON public.role_permissions
FOR SELECT USING (auth.uid() IS NOT NULL);

-- RLS Policies for user_roles table
-- Super admins can manage all user role assignments
CREATE POLICY "Super admins can manage all user roles" ON public.user_roles
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.user_roles ur
        JOIN public.roles r ON ur.role_id = r.id
        WHERE ur.user_id = auth.uid()
        AND ur.is_active = true
        AND r.name = 'super_admin'
    )
);

-- Admins can manage user role assignments (except super admin roles)
CREATE POLICY "Admins can manage non-super-admin user roles" ON public.user_roles
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.user_roles ur
        JOIN public.roles r ON ur.role_id = r.id
        WHERE ur.user_id = auth.uid()
        AND ur.is_active = true
        AND r.name IN ('super_admin', 'admin')
    )
    AND EXISTS (
        SELECT 1 FROM public.roles r
        WHERE r.id = user_roles.role_id
        AND r.name != 'super_admin'
    )
);

-- Managers can assign sales_rep and viewer roles
CREATE POLICY "Managers can assign basic user roles" ON public.user_roles
FOR INSERT WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.user_roles ur
        JOIN public.roles r ON ur.role_id = r.id
        WHERE ur.user_id = auth.uid()
        AND ur.is_active = true
        AND r.name IN ('super_admin', 'admin', 'manager')
    )
    AND EXISTS (
        SELECT 1 FROM public.roles r
        WHERE r.id = user_roles.role_id
        AND r.name IN ('sales_rep', 'viewer')
    )
);

-- Users can read their own role assignments
CREATE POLICY "Users can read their own roles" ON public.user_roles
FOR SELECT USING (user_id = auth.uid());

-- Users can read role assignments of users they manage (for managers)
CREATE POLICY "Managers can read team member roles" ON public.user_roles
FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.user_roles ur
        JOIN public.roles r ON ur.role_id = r.id
        WHERE ur.user_id = auth.uid()
        AND ur.is_active = true
        AND r.name IN ('super_admin', 'admin', 'manager')
    )
);

-- Create helper functions for permission checking
CREATE OR REPLACE FUNCTION public.user_has_permission(permission_name text)
RETURNS boolean AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1
        FROM public.user_roles ur
        JOIN public.roles r ON ur.role_id = r.id
        JOIN public.role_permissions rp ON r.id = rp.role_id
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
        JOIN public.roles r ON ur.role_id = r.id
        JOIN public.role_permissions rp ON r.id = rp.role_id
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
    JOIN public.roles r ON ur.role_id = r.id
    JOIN public.role_permissions rp ON r.id = rp.role_id
    JOIN public.permissions p ON rp.permission_id = p.id
    WHERE ur.user_id = user_uuid
    AND ur.is_active = true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
